import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { useCanvas, evtPos, isNarrow } from '../lib/useCanvas'
import { C, arrow, clear, label, makeRng, clamp } from '../lib/draw'

type Mode = 'lines' | 'filings' | 'compass'

interface Geo {
  w: number
  h: number
  cx: number
  cy: number
  L: number
  T: number
  a: number
  nx: number
  ny: number
  sx: number
  sy: number
  eps2: number
}

interface Seg {
  pts: number[]
  cum: number[]
  len: number
}

function makeGeo(w: number, h: number, deg: number): Geo {
  const L = Math.min(w * 0.34, h * 0.58)
  const T = L * 0.3
  const a = (-deg * Math.PI) / 180
  const cx = w / 2
  const cy = h / 2
  // Gilbert (two-pole) model: magnetic "charges" just inside the end faces.
  const d = L * 0.42
  return {
    w,
    h,
    cx,
    cy,
    L,
    T,
    a,
    nx: cx + Math.cos(a) * d,
    ny: cy + Math.sin(a) * d,
    sx: cx - Math.cos(a) * d,
    sy: cy - Math.sin(a) * d,
    eps2: (L * 0.04) ** 2,
  }
}

function field(g: Geo, x: number, y: number): [number, number] {
  let dx = x - g.nx
  let dy = y - g.ny
  let r2 = dx * dx + dy * dy + g.eps2
  let r3 = r2 * Math.sqrt(r2)
  let bx = dx / r3
  let by = dy / r3
  dx = x - g.sx
  dy = y - g.sy
  r2 = dx * dx + dy * dy + g.eps2
  r3 = r2 * Math.sqrt(r2)
  bx -= dx / r3
  by -= dy / r3
  return [bx, by]
}

function inside(g: Geo, x: number, y: number, pad = 0) {
  const dx = x - g.cx
  const dy = y - g.cy
  const u = dx * Math.cos(g.a) + dy * Math.sin(g.a)
  const v = -dx * Math.sin(g.a) + dy * Math.cos(g.a)
  return Math.abs(u) <= g.L / 2 + pad && Math.abs(v) <= g.T / 2 + pad
}

function toSeg(pts: number[]): Seg {
  const cum = [0]
  for (let i = 2; i < pts.length; i += 2) {
    cum.push(cum[cum.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]))
  }
  return { pts, cum, len: cum[cum.length - 1] }
}

function trace(g: Geo, count: number): Seg[] {
  const segs: Seg[] = []
  const step = Math.max(1.5, g.L / 90)
  const r0 = g.L * 0.02
  const total = Math.round(count * 1.5)
  // Pass 1: lines leaving the N pole (all kept). Pass 2: lines arriving at the S pole from far away
  // (traced backwards along −B; kept only if they did not come from N, to avoid duplicates).
  for (const fromN of [true, false]) {
    const px = fromN ? g.nx : g.sx
    const py = fromN ? g.ny : g.sy
    const tx = fromN ? g.sx : g.nx
    const ty = fromN ? g.sy : g.ny
    const sign = fromN ? 1 : -1
    for (let k = 0; k < total; k++) {
      const phi = (2 * Math.PI * (k + 0.5)) / total
      let x = px + r0 * Math.cos(phi)
      let y = py + r0 * Math.sin(phi)
      const local: number[][] = []
      let cur: number[] = []
      let reachedOther = false
      const flush = () => {
        if (cur.length >= 8) local.push(cur)
        cur = []
      }
      for (let s = 0; s < 5000; s++) {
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
        if (Math.hypot(x - tx, y - ty) < step * 1.5) {
          reachedOther = true
          break
        }
        if (x < -g.w * 0.6 || x > g.w * 1.6 || y < -g.h * 0.6 || y > g.h * 1.6) break
        if (inside(g, x, y)) flush()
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

export default function MagnetLevel() {
  const [deg, setDeg] = useState(0)
  const [count, setCount] = useState(18)
  const [mode, setMode] = useState<Mode>('lines')
  const [xray, setXray] = useState(false)
  const [flow, setFlow] = useState(true)
  const probe = useRef({ x: 0.5, y: 0.17 })
  const drag = useRef<'probe' | 'rotate' | null>(null)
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
      const g = makeGeo(w, h, deg)
      const key = `${w}|${h}|${deg}|${count}`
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

      // Draggable compass probe
      const px = probe.current.x * w
      const py = probe.current.y * h
      const inMag = inside(g, px, py)
      const [bx, by] = field(g, px, py)
      const m = Math.hypot(bx, by) || 1
      const [rx, ry] = field(g, g.cx + Math.cos(g.a) * (g.L / 2 + 3), g.cy + Math.sin(g.a) * (g.L / 2 + 3))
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
      label(ctx, isNarrow() ? 'Drag compass · drag elsewhere to rotate' : 'Drag the compass · drag anywhere else to rotate the magnet', 10, h - 12, { size: 11, color: C.muted })
    },
    isNarrow() ? 0.95 : 0.6,
    600,
    300,
  )

  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    const p = evtPos(e)
    const { w, h } = size.current
    drag.current = Math.hypot(p.x - probe.current.x * w, p.y - probe.current.y * h) < 40 ? 'probe' : 'rotate'
    e.currentTarget.setPointerCapture(e.pointerId)
    onMove(e)
  }
  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return
    const p = evtPos(e)
    const { w, h } = size.current
    if (drag.current === 'probe') {
      probe.current = { x: clamp(p.x / w, 0.03, 0.97), y: clamp(p.y / h, 0.04, 0.96) }
    } else {
      const a = Math.atan2(p.y - h / 2, p.x - w / 2)
      setDeg(Math.round((-a * 180) / Math.PI))
    }
  }
  const onUp = () => {
    drag.current = null
  }

  return (
    <>
      <div className="canvas-wrap">
        <canvas ref={ref} className="interactive" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
      </div>
      <div className="controls">
        <div className="seg" role="group" aria-label="Display mode">
          {(
            [
              ['lines', 'Field lines'],
              ['filings', 'Iron filings'],
              ['compass', 'Compass grid'],
            ] as const
          ).map(([id, name]) => (
            <button key={id} className={mode === id ? 'on' : ''} onClick={() => setMode(id)}>
              {name}
            </button>
          ))}
        </div>
        <label className="slider">
          <span>Rotation {deg}°</span>
          <input type="range" min={-180} max={180} value={deg} onChange={(e) => setDeg(+e.target.value)} />
        </label>
        {mode === 'lines' && (
          <label className="slider">
            <span>Field lines {count}</span>
            <input type="range" min={6} max={36} value={count} onChange={(e) => setCount(+e.target.value)} />
          </label>
        )}
        {mode === 'lines' && (
          <label className="check">
            <input type="checkbox" checked={flow} onChange={(e) => setFlow(e.target.checked)} /> Animate direction
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={xray} onChange={(e) => setXray(e.target.checked)} /> X-ray: magnetization inside
        </label>
      </div>
    </>
  )
}
