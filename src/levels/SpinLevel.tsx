import { useRef, useState } from 'react'
import DragSlider from '../lib/DragSlider'
import { emit } from '../kids/progress'
import { useCanvas, isNarrow } from '../lib/useCanvas'
import { C, arrow, clear, label, makeRng } from '../lib/draw'

// Electron: g ≈ 2.00232, μB = 5.788e-5 eV/T
const GHZ_PER_T = 28.025 // electron spin precession (Larmor) frequency per tesla
const MEV_PER_T = 0.11589 // Zeeman splitting gμB per tesla, in meV

export default function SpinLevel() {
  const [tab, setTab] = useState<'prec' | 'sg'>('prec')
  return (
    <>
      <div className="controls">
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={tab === 'prec'} className={tab === 'prec' ? 'on' : ''} onClick={() => setTab('prec')}>
            Spin in a magnetic field
          </button>
          <button role="tab" aria-selected={tab === 'sg'} className={tab === 'sg' ? 'on' : ''} onClick={() => setTab('sg')}>
            Stern–Gerlach experiment
          </button>
        </div>
      </div>
      {tab === 'prec' ? <Precession /> : <SternGerlach />}
    </>
  )
}

function Precession() {
  const [B, setB] = useState(0.35)
  const [tiltDeg, setTilt] = useState(35)
  const st = useRef({ phi: 0, trail: [] as [number, number, number][] })

  const ref = useCanvas(
    (ctx, w, h, _t, dt) => {
      const s = st.current
      s.phi += dt * 1.6 * B // display rate ∝ B; the real rate is ~10^10 times faster
      clear(ctx, w, h)
      const narrow = w < 560
      const cx = narrow ? w / 2 : w * 0.33
      const cy = narrow ? h * 0.33 : h * 0.55
      const S = narrow ? Math.min(w * 0.34, h * 0.24) : Math.min(w * 0.2, h * 0.36)
      const el = 0.35
      const az = 0.5
      const P = (x: number, y: number, z: number): [number, number] => {
        const X = x * Math.cos(az) - y * Math.sin(az)
        const D = x * Math.sin(az) + y * Math.cos(az)
        return [cx + X * S, cy - (z * Math.cos(el) - D * Math.sin(el)) * S]
      }
      const th = (tiltDeg * Math.PI) / 180
      const sv: [number, number, number] = [Math.sin(th) * Math.cos(s.phi), Math.sin(th) * Math.sin(s.phi), Math.cos(th)]
      // B axis
      const [b0x, b0y] = P(0, 0, -1.25)
      const [b1x, b1y] = P(0, 0, 1.45)
      arrow(ctx, b0x, b0y, b1x, b1y, B > 0 ? C.green : '#2d4a33', 2.5, 10)
      label(ctx, `B = ${B.toFixed(2)} T`, b1x + 10, b1y + 4, { size: 13, color: C.green, weight: 700 })
      // cone circle
      ctx.strokeStyle = 'rgba(240,180,41,0.35)'
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      for (let i = 0; i <= 64; i++) {
        const a = (2 * Math.PI * i) / 64
        const [x, y] = P(Math.sin(th) * Math.cos(a), Math.sin(th) * Math.sin(a), Math.cos(th))
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.setLineDash([])
      // electron
      const [ox, oy] = P(0, 0, 0)
      const g = ctx.createRadialGradient(ox - 4, oy - 4, 2, ox, oy, 14)
      g.addColorStop(0, '#b4d2ff')
      g.addColorStop(1, '#2f5fa8')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(ox, oy, 12, 0, Math.PI * 2)
      ctx.fill()
      label(ctx, 'e⁻', ox, oy, { size: 11, align: 'center', weight: 700 })
      // μ (antiparallel to spin for an electron)
      const [mx, my] = P(-0.75 * sv[0], -0.75 * sv[1], -0.75 * sv[2])
      arrow(ctx, ox, oy, mx, my, C.purple, 3, 10)
      label(ctx, 'μ', mx + 8, my + 6, { size: 14, color: C.purple, weight: 700 })
      // spin
      const [sx, sy] = P(sv[0], sv[1], sv[2])
      arrow(ctx, ox, oy, sx, sy, C.amber, 3.5, 11)
      label(ctx, 'S (spin)', sx + 8, sy - 6, { size: 13, color: C.amber, weight: 700 })

      // Zeeman energy diagram
      const ex0 = narrow ? 40 : w * 0.64
      const ex1 = narrow ? w - 16 : w - 20
      const ey0 = narrow ? h * 0.66 : h * 0.2
      const ey1 = narrow ? h - 30 : h * 0.84
      const Bmax = 2
      const EX = (b: number) => ex0 + (b / Bmax) * (ex1 - ex0)
      const EY = (e: number) => (ey0 + ey1) / 2 - (e / (MEV_PER_T * Bmax * 0.5)) * ((ey1 - ey0) / 2) * 0.9
      ctx.strokeStyle = C.axis
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(ex0, ey0)
      ctx.lineTo(ex0, ey1)
      ctx.lineTo(ex1, ey1)
      ctx.stroke()
      label(ctx, 'energy', ex0 + 4, ey0 - 6, { size: 11, color: C.muted })
      label(ctx, 'B (tesla)', EX(1.5), ey1 + 12, { size: 11, color: C.muted, align: 'center' })
      for (const b of [0, 1, 2]) label(ctx, `${b}`, EX(b), ey1 + 12, { size: 10, color: C.muted, align: 'center' })
      ctx.lineWidth = 2.5
      ctx.strokeStyle = C.north
      ctx.beginPath()
      ctx.moveTo(EX(0), EY(0))
      ctx.lineTo(EX(Bmax), EY((MEV_PER_T * Bmax) / 2))
      ctx.stroke()
      ctx.strokeStyle = C.south
      ctx.beginPath()
      ctx.moveTo(EX(0), EY(0))
      ctx.lineTo(EX(Bmax), EY((-MEV_PER_T * Bmax) / 2))
      ctx.stroke()
      label(ctx, 'mₛ = +½ (μ opposes B)', EX(Bmax), EY((MEV_PER_T * Bmax) / 2) - 12, { size: 11, color: '#ffb3ae', align: 'right' })
      label(ctx, 'mₛ = −½ (μ along B)', EX(Bmax), EY((-MEV_PER_T * Bmax) / 2) + 14, { size: 11, color: '#a9cbff', align: 'right' })
      const bx = EX(B)
      ctx.strokeStyle = C.amber
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(bx, EY((MEV_PER_T * B) / 2))
      ctx.lineTo(bx, EY((-MEV_PER_T * B) / 2))
      ctx.stroke()
      label(ctx, `ΔE = ${(MEV_PER_T * B * 1000).toFixed(0)} μeV`, bx + 6, EY(0), { size: 11, color: C.amber, bg: 'rgba(10,14,22,0.8)' })
    },
    isNarrow() ? 1.25 : 0.55,
    560,
    300,
  )

  const f = GHZ_PER_T * B
  return (
    <>
      <div className="canvas-wrap">
        <canvas ref={ref} />
      </div>
      <div className="readouts">
        <div>
          <b>{f.toFixed(2)} GHz</b>
          <span>precession (Larmor) frequency</span>
        </div>
        <div>
          <b>{f > 0 ? `${(1000 / f).toFixed(1)} ps` : '∞'}</b>
          <span>one turn of the cone</span>
        </div>
        <div>
          <b>{(MEV_PER_T * B * 1000).toFixed(1)} μeV</b>
          <span>Zeeman splitting gμB·B</span>
        </div>
      </div>
      <div className="controls">
        <label className="slider">
          <span>Magnetic field B = {B.toFixed(2)} T</span>
          <DragSlider min={0} max={2} step={0.01} value={B} onChange={(v) => {
              setB(v)
              emit('spin', 'B')
            }} />
        </label>
        <label className="slider">
          <span>Spin tilt from B: {tiltDeg}°</span>
          <DragSlider min={0} max={90} value={tiltDeg} onChange={setTilt} />
        </label>
      </div>
    </>
  )
}

interface Particle {
  x: number
  y0: number
  s: number
}

function SternGerlach() {
  const [quantum, setQuantum] = useState(true)
  const st = useRef({ parts: [] as Particle[], hits: [] as [number, number][], acc: 0, rnd: makeRng(5), q: true })

  const ref = useCanvas(
    (ctx, w, h, _t, dt) => {
      const s = st.current
      s.q = quantum
      const x0 = w * 0.1
      const x1 = w * 0.32
      const x2 = w * 0.6
      const xs = w * 0.88
      const cy = h * 0.5
      const D = h * 0.26
      const L1 = x2 - x1
      const k = D / (L1 * L1 + 2 * L1 * (xs - x2))
      const yAt = (p: Particle) => {
        if (p.x <= x1) return cy + p.y0
        if (p.x <= x2) return cy + p.y0 - k * p.s * (p.x - x1) ** 2
        return cy + p.y0 - k * p.s * (L1 * L1 + 2 * L1 * (p.x - x2))
      }
      s.acc += dt * 45
      while (s.acc > 1) {
        s.acc -= 1
        const r = s.rnd
        const gauss = (r() + r() + r() - 1.5) * 3
        s.parts.push({ x: x0, y0: gauss, s: s.q ? (r() < 0.5 ? 1 : -1) : 2 * r() - 1 })
      }
      const v = w * 0.32
      for (const p of s.parts) p.x += v * dt
      const still: Particle[] = []
      for (const p of s.parts) {
        if (p.x >= xs) {
          s.hits.push([yAt({ ...p, x: xs }), s.rnd()])
          if (s.hits.length > 2500) s.hits.shift()
        } else still.push(p)
      }
      s.parts = still

      clear(ctx, w, h)
      // oven
      ctx.fillStyle = '#5a3a2a'
      ctx.fillRect(x0 - 34, cy - 20, 30, 40)
      label(ctx, 'oven (Ag)', x0 - 19, cy + 32, { size: 11, align: 'center', color: C.muted })
      // slit
      ctx.fillStyle = '#3a4a63'
      ctx.fillRect(x0 + 20, cy - 40, 4, 36)
      ctx.fillRect(x0 + 20, cy + 4, 4, 36)
      // magnet pole pieces: pointed N on top, grooved S below → strong field gradient
      ctx.fillStyle = C.north
      ctx.fillRect(x1, cy - h * 0.34, L1, h * 0.28)
      ctx.fillStyle = C.south
      ctx.fillRect(x1, cy + h * 0.1, L1, h * 0.24)
      label(ctx, 'N', (x1 + x2) / 2, cy - h * 0.24, { size: 14, weight: 800, align: 'center' })
      label(ctx, 'S', (x1 + x2) / 2, cy + h * 0.22, { size: 14, weight: 800, align: 'center' })
      label(ctx, 'non-uniform field', (x1 + x2) / 2, cy + h * 0.38, { size: 11, align: 'center', color: C.muted })
      // screen
      ctx.fillStyle = '#1c2636'
      ctx.fillRect(xs, cy - h * 0.42, 8, h * 0.84)
      // particles in flight
      for (const p of s.parts) {
        ctx.fillStyle = 'rgba(230,237,243,0.9)'
        ctx.beginPath()
        ctx.arc(p.x, yAt(p), 2, 0, Math.PI * 2)
        ctx.fill()
      }
      // hits
      ctx.fillStyle = 'rgba(240,180,41,0.55)'
      for (const [y, r] of s.hits) ctx.fillRect(xs - 2 + r * 10, y - 1, 2, 2)
      // histogram
      const bins = new Array(40).fill(0)
      const top = cy - h * 0.42
      const bh = (h * 0.84) / 40
      for (const [y] of s.hits) {
        const b = Math.floor((y - top) / bh)
        if (b >= 0 && b < 40) bins[b]++
      }
      const mx = Math.max(10, ...bins)
      ctx.fillStyle = 'rgba(240,180,41,0.85)'
      bins.forEach((c, i) => ctx.fillRect(xs + 12, top + i * bh + 1, (c / mx) * (w - xs - 18), bh - 2))
      label(ctx, s.q ? 'Quantum: two spots' : 'Classical expectation: a smear', (x1 + x2) / 2, 16, { size: 13, weight: 700, align: 'center', color: s.q ? C.amber : C.teal })
    },
    isNarrow() ? 0.9 : 0.5,
    480,
    260,
  )

  return (
    <>
      <div className="canvas-wrap">
        <canvas ref={ref} />
      </div>
      <div className="controls">
        <div className="seg" role="group" aria-label="Model">
          <button className={quantum ? 'on' : ''} onClick={() => setQuantum(true)}>
            Quantum (what nature does)
          </button>
          <button className={!quantum ? 'on' : ''} onClick={() => {
              setQuantum(false)
              emit('spin', 'classical')
            }}>
            Classical spinning magnets
          </button>
        </div>
        <button
          onClick={() => {
            st.current.hits = []
          }}
        >
          Clear screen
        </button>
      </div>
      <p className="caption">
        Silver atoms (one unpaired 5s electron) fly through a magnet whose field gets stronger towards the pointed pole. The force F = ∇(μ·B) deflects them by an amount
        that depends on how μ is oriented. If moments could point in any direction you would get a continuous smear. Stern and Gerlach (1922) saw exactly two spots:
        the spin component along the field can only be +½ħ or −½ħ. This was the first direct evidence of spin quantization.
      </p>
    </>
  )
}
