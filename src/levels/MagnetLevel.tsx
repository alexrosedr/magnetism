import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import DragSlider from '../lib/DragSlider'
import { emit } from '../kids/progress'
import { useCanvas, evtPos, isNarrow } from '../lib/useCanvas'
import { C, arrow, clear, label, makeRng, clamp } from '../lib/draw'

type Mode = 'lines' | 'filings' | 'compass'
type Shape = 'bar' | 'horseshoe'

interface Charge {
  x: number
  y: number
  q: number
}

interface Geo {
  w: number
  h: number
  cx: number
  cy: number
  a: number
  shape: Shape
  /** bar: length and thickness */
  L: number
  T: number
  /** horseshoe (local units): length along the legs, outer width, arm thickness, centre of the bend */
  H: number
  W: number
  t: number
  uc: number
  /** Gilbert model: magnetic pole "charges" on the pole faces */
  charges: Charge[]
  eps2: number
  nSeed: [number, number]
  sSeed: [number, number]
  seedR: number
  refPt: [number, number]
  size: number
}

interface Seg {
  pts: number[]
  cum: number[]
  len: number
}

function toScreen(cx: number, cy: number, a: number, u: number, v: number): [number, number] {
  return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]
}

function makeGeo(w: number, h: number, deg: number, shape: Shape): Geo {
  const cx = w / 2
  const cy = h / 2
  if (shape === 'bar') {
    const a = (-deg * Math.PI) / 180
    const L = Math.min(w * 0.34, h * 0.58)
    const T = L * 0.3
    // Charges just inside the end faces.
    const d = L * 0.42
    const n = toScreen(cx, cy, a, d, 0)
    const s = toScreen(cx, cy, a, -d, 0)
    return {
      w,
      h,
      cx,
      cy,
      a,
      shape,
      L,
      T,
      H: 0,
      W: 0,
      t: 0,
      uc: 0,
      charges: [
        { x: n[0], y: n[1], q: 1 },
        { x: s[0], y: s[1], q: -1 },
      ],
      eps2: (L * 0.04) ** 2,
      nSeed: n,
      sSeed: s,
      seedR: L * 0.02,
      refPt: toScreen(cx, cy, a, L / 2 + 3, 0),
      size: L,
    }
  }
  // Horseshoe: a bar bent into a U, magnetized along its own curve. Then ∇·M = 0 inside and
  // M·n = 0 on the side walls, so the only magnetic "charges" sit on the two pole faces.
  // Slider 0° = opening facing down.
  const a0 = (-deg * Math.PI) / 180 + Math.PI / 2
  const H0 = Math.min(h * 0.5, w * 0.4)
  // Pivot near the pole gap (canvas centre) so the field below the tips stays in view.
  return horseshoe(w, h, w / 2 - Math.cos(a0) * H0 * 0.22, h / 2 - Math.sin(a0) * H0 * 0.22, a0, H0)
}

function horseshoe(w: number, h: number, cx: number, cy: number, a: number, H: number): Geo {
  const shape: Shape = 'horseshoe'
  const W = H * 0.8
  const t = W * 0.3
  const uc = -H / 2 + W / 2
  const vN = -(W / 2 - t / 2)
  const vS = W / 2 - t / 2
  const uf = H / 2 - t * 0.2
  const K = 5
  const charges: Charge[] = []
  for (let k = 0; k < K; k++) {
    const off = (k / (K - 1) - 0.5) * t * 0.8
    const pn = toScreen(cx, cy, a, uf, vN + off)
    const ps = toScreen(cx, cy, a, uf, vS + off)
    charges.push({ x: pn[0], y: pn[1], q: 1 / K }, { x: ps[0], y: ps[1], q: -1 / K })
  }
  return {
    w,
    h,
    cx,
    cy,
    a,
    shape,
    L: H,
    T: t,
    H,
    W,
    t,
    uc,
    charges,
    eps2: (t * 0.12) ** 2,
    nSeed: toScreen(cx, cy, a, uf, vN),
    sSeed: toScreen(cx, cy, a, uf, vS),
    seedR: t * 0.1,
    refPt: toScreen(cx, cy, a, H / 2 + 3, vN),
    size: H,
  }
}

function field(g: Geo, x: number, y: number): [number, number] {
  let bx = 0
  let by = 0
  for (const c of g.charges) {
    const dx = x - c.x
    const dy = y - c.y
    const r2 = dx * dx + dy * dy + g.eps2
    const k = c.q / (r2 * Math.sqrt(r2))
    bx += dx * k
    by += dy * k
  }
  return [bx, by]
}

function inside(g: Geo, x: number, y: number, pad = 0) {
  const dx = x - g.cx
  const dy = y - g.cy
  const u = dx * Math.cos(g.a) + dy * Math.sin(g.a)
  const v = -dx * Math.sin(g.a) + dy * Math.cos(g.a)
  if (g.shape === 'bar') return Math.abs(u) <= g.L / 2 + pad && Math.abs(v) <= g.T / 2 + pad
  const av = Math.abs(v)
  const ri = g.W / 2 - g.t
  if (u >= g.uc && u <= g.H / 2 + pad && av >= ri - pad && av <= g.W / 2 + pad) return true
  if (u < g.uc) {
    const r = Math.hypot(u - g.uc, v)
    return r >= ri - pad && r <= g.W / 2 + pad
  }
  return false
}

function toSeg(pts: number[]): Seg {
  const cum = [0]
  for (let i = 2; i < pts.length; i += 2) {
    cum.push(cum[cum.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]))
  }
  return { pts, cum, len: cum[cum.length - 1] }
}

/**
 * Horseshoe seeds: walk a contour just outside the whole magnet outline and place seeds at equal
 * steps of outgoing (N pass) or incoming (S pass) flux B·n. Line density then follows the real flux,
 * including leakage through the side walls of the legs, not only through the pole faces.
 */
function fluxSeeds(g: Geo, out: boolean, n: number): [number, number][] {
  const d = 1.5
  const ds = 2
  const ro = g.W / 2
  const ri = ro - g.t
  const samples: { u: number; v: number; nu: number; nv: number }[] = []
  const line = (u0: number, v0: number, u1: number, v1: number, nu: number, nv: number) => {
    const len = Math.hypot(u1 - u0, v1 - v0)
    const k = Math.max(1, Math.round(len / ds))
    for (let i = 0; i < k; i++) {
      const f = (i + 0.5) / k
      samples.push({ u: u0 + (u1 - u0) * f, v: v0 + (v1 - v0) * f, nu, nv })
    }
  }
  const arc = (r: number, inward: boolean) => {
    if (r <= 0) return
    const k = Math.max(4, Math.round((Math.PI * r) / ds))
    for (let i = 0; i < k; i++) {
      const th = Math.PI / 2 + (Math.PI * (i + 0.5)) / k
      const c = Math.cos(th)
      const sn = Math.sin(th)
      samples.push({ u: g.uc + r * c, v: r * sn, nu: inward ? -c : c, nv: inward ? -sn : sn })
    }
  }
  for (const sg of [-1, 1]) {
    line(g.H / 2 + d, sg * ro, g.H / 2 + d, sg * ri, 1, 0) // pole face
    line(g.uc, sg * (ro + d), g.H / 2, sg * (ro + d), 0, sg) // outer wall
    line(g.uc, sg * (ri - d), g.H / 2, sg * (ri - d), 0, -sg) // inner wall
  }
  arc(ro + d, false)
  arc(ri - d, true)
  const ca = Math.cos(g.a)
  const sa = Math.sin(g.a)
  const pts: { x: number; y: number; f: number }[] = []
  let total = 0
  for (const p of samples) {
    const [x, y] = toScreen(g.cx, g.cy, g.a, p.u, p.v)
    const nx = p.nu * ca - p.nv * sa
    const ny = p.nu * sa + p.nv * ca
    const [bx, by] = field(g, x, y)
    const flux = Math.max(0, (out ? 1 : -1) * (bx * nx + by * ny)) * ds
    total += flux
    pts.push({ x, y, f: flux })
  }
  const seeds: [number, number][] = []
  if (total <= 0) return seeds
  let acc = 0
  let next = 0.5
  for (const p of pts) {
    acc += (p.f / total) * n
    while (acc >= next && seeds.length < n) {
      seeds.push([p.x, p.y])
      next += 1
    }
  }
  return seeds
}

function trace(g: Geo, count: number): Seg[] {
  const segs: Seg[] = []
  const step = Math.max(1.5, g.size / 90)
  const total = Math.round(count * 1.5)
  // Pass 1: lines leaving the N pole (all kept). Pass 2: lines arriving at the S pole from far away
  // (traced backwards along −B; kept only if they did not come from N, to avoid duplicates).
  for (const fromN of [true, false]) {
    const [px, py] = fromN ? g.nSeed : g.sSeed
    const sign = fromN ? 1 : -1
    const targets = g.charges.filter((c) => (fromN ? c.q < 0 : c.q > 0))
    const hitR = step * 1.5
    // Seeds. Bar: a small circle around the pole charge. Horseshoe: points spread evenly just outside
    // the pole face, so line density follows the flux that actually leaves (or enters) the face.
    const seeds: [number, number][] = []
    if (g.shape === 'bar') {
      for (let k = 0; k < total; k++) {
        const phi = (2 * Math.PI * (k + 0.5)) / total
        seeds.push([px + g.seedR * Math.cos(phi), py + g.seedR * Math.sin(phi)])
      }
    } else {
      seeds.push(...fluxSeeds(g, fromN, Math.round(count * 1.2)))
    }
    for (const [sx0, sy0] of seeds) {
      let x = sx0
      let y = sy0
      const local: number[][] = []
      let cur: number[] = []
      let reachedOther = false
      const flush = () => {
        if (cur.length >= 8) local.push(cur)
        cur = []
      }
      for (let s = 0; s < 4000; s++) {
        const [b1x, b1y] = field(g, x, y)
        const m1 = Math.hypot(b1x, b1y) * sign
        if (!m1) break
        const mx = x + ((b1x / m1) * step) / 2
        const my = y + ((b1y / m1) * step) / 2
        const [b2x, b2y] = field(g, mx, my)
        const m2 = Math.hypot(b2x, b2y) * sign
        if (!m2) break
        x += (b2x / m2) * step
        y += (b2y / m2) * step
        const ins = inside(g, x, y)
        if (g.shape === 'horseshoe' ? ins : targets.some((c) => Math.hypot(x - c.x, y - c.y) < hitR)) {
          reachedOther = true
          break
        }
        if (x < -g.w * 0.6 || x > g.w * 1.6 || y < -g.h * 0.6 || y > g.h * 1.6) break
        if (ins) flush()
        else cur.push(x, y)
      }
      flush()
      if (!fromN && reachedOther) continue
      for (const pts of local) {
        if (fromN) segs.push(toSeg(pts))
        else {
          // reverse so the points run along B (towards S)
          const rev: number[] = []
          for (let i = pts.length - 2; i >= 0; i -= 2) rev.push(pts[i], pts[i + 1])
          segs.push(toSeg(rev))
        }
      }
    }
  }
  return segs
}

function drawBar(ctx: CanvasRenderingContext2D, g: Geo, xray: boolean) {
  ctx.save()
  ctx.translate(g.cx, g.cy)
  ctx.rotate(g.a)
  ctx.fillStyle = C.south
  ctx.fillRect(-g.L / 2, -g.T / 2, g.L / 2, g.T)
  ctx.fillStyle = C.north
  ctx.fillRect(0, -g.T / 2, g.L / 2, g.T)
  const gr = ctx.createLinearGradient(0, -g.T / 2, 0, g.T / 2)
  gr.addColorStop(0, 'rgba(255,255,255,0.28)')
  gr.addColorStop(0.45, 'rgba(255,255,255,0)')
  gr.addColorStop(1, 'rgba(0,0,0,0.3)')
  ctx.fillStyle = gr
  ctx.fillRect(-g.L / 2, -g.T / 2, g.L, g.T)
  if (xray) {
    ctx.fillStyle = 'rgba(10,14,22,0.55)'
    ctx.fillRect(-g.L / 2, -g.T / 2, g.L, g.T)
    for (let i = 0; i < 6; i++) {
      for (const v of [-g.T / 4, g.T / 4]) {
        const u = -g.L / 2 + (g.L * (i + 0.5)) / 6
        arrow(ctx, u - g.L / 18, v, u + g.L / 18, v, '#ffffff', 1.6, 6)
      }
    }
  }
  ctx.restore()
  const fs = Math.max(12, Math.min(22, g.T * 0.55))
  if (!xray) {
    label(ctx, 'N', g.cx + Math.cos(g.a) * g.L * 0.25, g.cy + Math.sin(g.a) * g.L * 0.25, { size: fs, weight: 800, align: 'center' })
    label(ctx, 'S', g.cx - Math.cos(g.a) * g.L * 0.25, g.cy - Math.sin(g.a) * g.L * 0.25, { size: fs, weight: 800, align: 'center' })
  } else {
    label(ctx, 'M (S → N)', g.cx, g.cy + g.T / 2 + 14, { size: 12, align: 'center', color: '#fff', bg: 'rgba(10,14,22,0.7)' })
  }
}

function horseshoeHalf(ctx: CanvasRenderingContext2D, g: Geo, north: boolean) {
  const ro = g.W / 2
  const ri = ro - g.t
  const sgn = north ? -1 : 1
  ctx.beginPath()
  ctx.moveTo(g.uc - ro, 0)
  ctx.arc(g.uc, 0, ro, Math.PI, Math.PI - (sgn * Math.PI) / 2, !north)
  ctx.lineTo(g.H / 2, sgn * ro)
  ctx.lineTo(g.H / 2, sgn * ri)
  ctx.lineTo(g.uc, sgn * ri)
  ctx.arc(g.uc, 0, ri, Math.PI - (sgn * Math.PI) / 2, Math.PI, north)
  ctx.closePath()
}

function drawHorseshoe(ctx: CanvasRenderingContext2D, g: Geo, xray: boolean) {
  ctx.save()
  ctx.translate(g.cx, g.cy)
  ctx.rotate(g.a)
  for (const north of [true, false]) {
    horseshoeHalf(ctx, g, north)
    ctx.fillStyle = north ? C.north : C.south
    ctx.fill()
    ctx.fillStyle = xray ? 'rgba(10,14,22,0.55)' : 'rgba(255,255,255,0.1)'
    ctx.fill()
  }
  // polished pole tips
  ctx.fillStyle = xray ? 'rgba(200,205,215,0.25)' : 'rgba(225,230,238,0.85)'
  ctx.fillRect(g.H / 2 - g.t * 0.45, -g.W / 2, g.t * 0.45, g.t)
  ctx.fillRect(g.H / 2 - g.t * 0.45, g.W / 2 - g.t, g.t * 0.45, g.t)
  if (xray) {
    // M runs inside the U from the S pole face, round the bend, to the N pole face.
    const ro = g.W / 2
    const mid = ro - g.t / 2
    const al = g.t * 0.32
    const legLen = g.H / 2 - g.uc
    for (let i = 0; i < 3; i++) {
      const u = g.uc + (legLen * (i + 0.5)) / 3
      arrow(ctx, u + al, mid, u - al, mid, '#ffffff', 1.6, 6)
      arrow(ctx, u - al, -mid, u + al, -mid, '#ffffff', 1.6, 6)
    }
    for (const th of [0.62 * Math.PI, Math.PI, 1.38 * Math.PI]) {
      const x = g.uc + mid * Math.cos(th)
      const y = mid * Math.sin(th)
      // tangent in the direction of increasing θ: from the S half of the bend to the N half
      const tx = -Math.sin(th)
      const ty = Math.cos(th)
      arrow(ctx, x - tx * al, y - ty * al, x + tx * al, y + ty * al, '#ffffff', 1.6, 6)
    }
  }
  ctx.restore()
  const fs = Math.max(12, Math.min(20, g.t * 0.55))
  const [nx, ny] = toScreen(g.cx, g.cy, g.a, g.H / 2 - g.t * 1.05, -(g.W / 2 - g.t / 2))
  const [sx, sy] = toScreen(g.cx, g.cy, g.a, g.H / 2 - g.t * 1.05, g.W / 2 - g.t / 2)
  if (!xray) {
    label(ctx, 'N', nx, ny, { size: fs, weight: 800, align: 'center' })
    label(ctx, 'S', sx, sy, { size: fs, weight: 800, align: 'center' })
  } else {
    const [mx, my] = toScreen(g.cx, g.cy, g.a, g.uc - g.W / 2 - 16, 0)
    label(ctx, 'M (S → round → N)', mx, my, { size: 12, align: 'center', color: '#fff', bg: 'rgba(10,14,22,0.7)' })
  }
}

export default function MagnetLevel() {
  const [deg, setDeg] = useState(0)
  const [shape, setShape] = useState<Shape>('bar')
  const [count, setCount] = useState(18)
  const [mode, setMode] = useState<Mode>('lines')
  const [xray, setXray] = useState(false)
  const [flow, setFlow] = useState(true)
  const probe = useRef({ x: 0.5, y: 0.17 })
  const size = useRef({ w: 1, h: 1 })
  const cache = useRef<{ key: string; segs: Seg[] }>({ key: '', segs: [] })
  const filings = useMemo(() => {
    const r = makeRng(7)
    const out: number[] = []
    for (let i = 0; i < 6000; i++) out.push(r(), r(), r())
    return out
  }, [])

  const ref = useCanvas(
    (ctx, w, h, t) => {
      size.current = { w, h }
      clear(ctx, w, h)
      const g = makeGeo(w, h, deg, shape)
      const key = `${w}|${h}|${deg}|${count}|${shape}`
      if (cache.current.key !== key) cache.current = { key, segs: trace(g, count) }
      const segs = cache.current.segs

      if (mode === 'lines') {
        ctx.lineWidth = 1.4
        ctx.strokeStyle = 'rgba(122,162,247,0.7)'
        for (const s of segs) {
          ctx.beginPath()
          ctx.moveTo(s.pts[0], s.pts[1])
          for (let i = 2; i < s.pts.length; i += 2) ctx.lineTo(s.pts[i], s.pts[i + 1])
          ctx.stroke()
        }
        // Arrowheads moving along B (N → S outside the magnet)
        const sp = 46
        const off = flow ? (t * 30) % sp : sp / 2
        ctx.fillStyle = '#c8d6ff'
        for (const s of segs) {
          let j = 0
          for (let d = off; d < s.len; d += sp) {
            while (j < s.cum.length - 2 && s.cum[j + 1] < d) j++
            const x0 = s.pts[2 * j]
            const y0 = s.pts[2 * j + 1]
            const x1 = s.pts[2 * j + 2]
            const y1 = s.pts[2 * j + 3]
            const seg = s.cum[j + 1] - s.cum[j] || 1
            const f = (d - s.cum[j]) / seg
            const x = x0 + (x1 - x0) * f
            const y = y0 + (y1 - y0) * f
            const a = Math.atan2(y1 - y0, x1 - x0)
            ctx.save()
            ctx.translate(x, y)
            ctx.rotate(a)
            ctx.beginPath()
            ctx.moveTo(5, 0)
            ctx.lineTo(-4, -3.5)
            ctx.lineTo(-4, 3.5)
            ctx.closePath()
            ctx.fill()
            ctx.restore()
          }
        }
      } else if (mode === 'filings') {
        const n = Math.min(6000, Math.floor((w * h) / 95))
        ctx.strokeStyle = 'rgba(205,210,220,0.75)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        for (let i = 0; i < n; i++) {
          const x = filings[3 * i] * w
          const y = filings[3 * i + 1] * h
          if (inside(g, x, y, 2)) continue
          const [bx, by] = field(g, x, y)
          const m = Math.hypot(bx, by) || 1
          const l = 3 + filings[3 * i + 2] * 3
          ctx.moveTo(x - (bx / m) * l, y - (by / m) * l)
          ctx.lineTo(x + (bx / m) * l, y + (by / m) * l)
        }
        ctx.stroke()
      } else {
        const sp = w < 500 ? 34 : 42
        for (let y = sp / 2; y < h; y += sp) {
          for (let x = sp / 2; x < w; x += sp) {
            if (inside(g, x, y, 8)) continue
            const [bx, by] = field(g, x, y)
            const m = Math.hypot(bx, by) || 1
            const ux = bx / m
            const uy = by / m
            const l = sp * 0.36
            ctx.lineWidth = 3
            ctx.lineCap = 'round'
            ctx.strokeStyle = '#d0d7de'
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x - ux * l, y - uy * l)
            ctx.stroke()
            ctx.strokeStyle = C.north
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x + ux * l, y + uy * l)
            ctx.stroke()
          }
        }
      }

      // The magnet
      if (shape === 'bar') drawBar(ctx, g, xray)
      else drawHorseshoe(ctx, g, xray)

      // Draggable compass probe
      const px = probe.current.x * w
      const py = probe.current.y * h
      const inMag = inside(g, px, py)
      const [bx, by] = field(g, px, py)
      const m = Math.hypot(bx, by) || 1
      const [rx, ry] = field(g, g.refPt[0], g.refPt[1])
      const ref0 = Math.hypot(rx, ry)
      ctx.beginPath()
      ctx.arc(px, py, 22, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(16,22,34,0.92)'
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = '#c9d1d9'
      ctx.stroke()
      if (!inMag) {
        const ux = bx / m
        const uy = by / m
        ctx.fillStyle = C.north
        ctx.beginPath()
        ctx.moveTo(px + ux * 18, py + uy * 18)
        ctx.lineTo(px - uy * 4.5, py + ux * 4.5)
        ctx.lineTo(px + uy * 4.5, py - ux * 4.5)
        ctx.fill()
        ctx.fillStyle = '#e6edf3'
        ctx.beginPath()
        ctx.moveTo(px - ux * 18, py - uy * 18)
        ctx.lineTo(px - uy * 4.5, py + ux * 4.5)
        ctx.lineTo(px + uy * 4.5, py - ux * 4.5)
        ctx.fill()
      }
      const pct = (m / ref0) * 100
      const txt = inMag ? 'inside the magnet' : `|B| ≈ ${pct >= 10 ? pct.toFixed(0) : pct.toFixed(1)}% of pole value`
      label(ctx, txt, clamp(px, 90, w - 90), py + (py > h - 50 ? -34 : 34), { size: 12, align: 'center', bg: 'rgba(10,14,22,0.85)' })
      label(ctx, isNarrow() ? 'Drag to rotate the magnet' : 'Drag anywhere to rotate the magnet – watch the compass', 10, h - 12, { size: 11, color: C.muted })
    },
    isNarrow() ? 0.95 : 0.6,
    600,
    300,
  )

  // The compass stays where it is. Only a real drag rotates the magnet, and it turns relative to where the
  // finger started, so a plain touch/tap never changes the rotation and the magnet never jumps.
  const dragStart = useRef<{ x: number; y: number; angle: number; deg: number; moved: boolean } | null>(null)
  const pointerAngle = (p: { x: number; y: number }) => {
    const { w, h } = size.current
    return (-Math.atan2(p.y - h / 2, p.x - w / 2) * 180) / Math.PI
  }
  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    const p = evtPos(e)
    dragStart.current = { x: p.x, y: p.y, angle: pointerAngle(p), deg, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    const st = dragStart.current
    if (!st) return
    const p = evtPos(e)
    if (!st.moved) {
      if (Math.hypot(p.x - st.x, p.y - st.y) < 10) return
      st.moved = true
      st.angle = pointerAngle(p) // start turning from here – no jump
    }
    emit('magnet', 'rotate')
    let d = Math.round(st.deg + (pointerAngle(p) - st.angle))
    d = ((((d + 180) % 360) + 360) % 360) - 180
    setDeg(d)
  }
  const onUp = () => {
    dragStart.current = null
  }

  return (
    <>
      <div className="canvas-wrap">
        <canvas ref={ref} className="interactive" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
      </div>
      <div className="controls">
        <div className="seg" role="group" aria-label="Magnet shape">
          <button className={shape === 'bar' ? 'on' : ''} onClick={() => {
              if (shape === 'bar') return
              setShape('bar')
              probe.current = { x: 0.5, y: 0.17 }
            }} aria-pressed={shape === 'bar'}>
            ▬ Bar
          </button>
          <button className={shape === 'horseshoe' ? 'on' : ''} onClick={() => {
              if (shape === 'horseshoe') return
              setShape('horseshoe')
              emit('magnet', 'horseshoe')
              probe.current = { x: 0.8, y: 0.22 }
            }} aria-pressed={shape === 'horseshoe'}>
            ∩ Horseshoe
          </button>
        </div>
        <div className="seg" role="group" aria-label="Display mode">
          {(
            [
              ['lines', 'Field lines'],
              ['filings', 'Iron filings'],
              ['compass', 'Compass grid'],
            ] as const
          ).map(([id, name]) => (
            <button key={id} className={mode === id ? 'on' : ''} onClick={() => {
                setMode(id)
                if (id === 'filings') emit('magnet', 'filings')
              }}>
              {name}
            </button>
          ))}
        </div>
        <label className="slider">
          <span>Rotation {deg}°</span>
          <DragSlider min={-180} max={180} value={deg} onChange={(v) => {
              setDeg(v)
              emit('magnet', 'rotate')
            }} />
        </label>
        {mode === 'lines' && (
          <label className="slider">
            <span>Field lines {count}</span>
            <DragSlider min={6} max={36} value={count} onChange={setCount} />
          </label>
        )}
        {mode === 'lines' && (
          <label className="check">
            <input type="checkbox" checked={flow} onChange={(e) => setFlow(e.target.checked)} /> Animate direction
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={xray} onChange={(e) => {
              setXray(e.target.checked)
              if (e.target.checked) emit('magnet', 'xray')
            }} /> X-ray: magnetization inside
        </label>
      </div>
    </>
  )
}
