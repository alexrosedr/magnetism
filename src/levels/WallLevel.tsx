import { useRef, useState } from 'react'
import DragSlider from '../lib/DragSlider'
import { emit } from '../kids/progress'
import { useCanvas, isNarrow } from '../lib/useCanvas'
import { C, arrow, clear, label, mixColor, clamp } from '../lib/draw'

// Iron (bcc Fe, room temperature) material constants
const A_FE = 2.1e-11 // exchange stiffness, J/m
const K_FE = 4.8e4 // magnetocrystalline anisotropy K1, J/m^3
const LATTICE_NM = 0.287 // bcc Fe lattice constant
const WIN = 400 // visible window, nm
const DEFECTS = [-120, -45, 40, 115]
const H_PIN = 0.45

const RED: [number, number, number] = [239, 83, 80]
const BLUE: [number, number, number] = [66, 165, 245]
const AMB: [number, number, number] = [240, 180, 41]

export default function WallLevel() {
  const [aM, setAM] = useState(1)
  const [kM, setKM] = useState(1)
  const [hf, setHf] = useState(0)
  const [type, setType] = useState<'bloch' | 'neel'>('bloch')
  const [pin, setPin] = useState(true)
  const st = useRef({ x0: 0, pinned: false })

  const A = A_FE * aM
  const K = K_FE * kM
  const delta = Math.sqrt(A / K) * 1e9 // nm
  const width = Math.PI * delta
  const sigma = 4 * Math.sqrt(A * K) * 1e3 // mJ/m²

  const ref = useCanvas(
    (ctx, w, h, _t, dt) => {
      const s = st.current
      // Wall dynamics: field favouring the "up" domain pushes the wall to the right.
      const v = hf * 140 // nm/s (illustrative mobility)
      let nx = s.x0 + v * dt
      s.pinned = false
      if (pin && Math.abs(hf) < H_PIN) {
        for (const d of DEFECTS) {
          if ((s.x0 - d) * (nx - d) <= 0 && v !== 0) {
            nx = d
            s.pinned = true
          }
          if (Math.abs(s.x0 - d) < 1e-6) {
            nx = d
            s.pinned = v !== 0
          }
        }
      }
      s.x0 = clamp(nx, -WIN / 2 + 30, WIN / 2 - 30)
      if (s.pinned) emit('wall', 'pinned')

      clear(ctx, w, h)
      const pad = 18
      const X = (nm: number) => pad + ((nm + WIN / 2) / WIN) * (w - 2 * pad)
      const topH = h * 0.56
      const yc = topH * 0.55
      const Lr = Math.min(topH * 0.5, 64)

      // wall region
      const wl = X(s.x0 - width / 2)
      const wr = X(s.x0 + width / 2)
      ctx.fillStyle = 'rgba(240,180,41,0.09)'
      ctx.fillRect(wl, 22, wr - wl, topH - 30)
      ctx.strokeStyle = 'rgba(240,180,41,0.6)'
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(wl, 22)
      ctx.lineTo(wl, topH - 8)
      ctx.moveTo(wr, 22)
      ctx.lineTo(wr, topH - 8)
      ctx.stroke()
      ctx.setLineDash([])
      label(ctx, `wall ≈ ${width.toFixed(0)} nm`, (wl + wr) / 2, topH - 2, { size: 12, align: 'center', color: C.amber, bg: 'rgba(10,14,22,0.85)' })
      label(ctx, 'Domain 1: M ↑', pad, 12, { size: 12, color: '#ffb3ae' })
      label(ctx, 'Domain 2: M ↓', w - pad, 12, { size: 12, color: '#a9cbff', align: 'right' })

      // defects
      if (pin) {
        for (const d of DEFECTS) {
          const x = X(d)
          ctx.fillStyle = '#6e7681'
          ctx.beginPath()
          ctx.arc(x, yc + Lr * 0.75, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // spin chain
      const n = clamp(Math.round((w - 2 * pad) / 16), 17, 45)
      for (let i = 0; i < n; i++) {
        const xn = -WIN / 2 + (WIN * (i + 0.5)) / n
        const th = 2 * Math.atan(Math.exp((xn - s.x0) / delta))
        const my = Math.cos(th)
        const perp = Math.sin(th)
        const mx = type === 'neel' ? perp : 0
        const mz = type === 'bloch' ? perp : 0
        const dx = (mx - mz * 0.5) * Lr
        const dy = -my * Lr + mz * 0.32 * Lr
        const x = X(xn)
        const col = mixColor([
          [Math.max(0, my), RED],
          [Math.max(0, -my), BLUE],
          [perp * 1.2, AMB],
        ])
        arrow(ctx, x - dx / 2, yc - dy / 2, x + dx / 2, yc + dy / 2, col, mz > 0.3 ? 2.6 : 2, mz > 0.3 ? 9 : 7)
      }
      // axis hint
      const ax = w - pad - 40
      const ay = topH - 34
      if (!isNarrow()) {
        arrow(ctx, ax, ay, ax + 22, ay, C.muted, 1.2, 5)
        arrow(ctx, ax, ay, ax, ay - 22, C.muted, 1.2, 5)
        arrow(ctx, ax, ay, ax - 12, ay + 8, C.muted, 1.2, 5)
        label(ctx, 'x', ax + 26, ay, { size: 10, color: C.muted })
        label(ctx, 'y', ax + 4, ay - 26, { size: 10, color: C.muted })
        label(ctx, 'z (out)', ax - 16, ay + 14, { size: 10, color: C.muted, align: 'right' })
      }
      if (s.pinned) label(ctx, 'Pinned at a defect – raise the field to break free', w / 2, 34, { size: 12, align: 'center', color: '#fff', bg: 'rgba(110,118,129,0.6)' })

      // profile plot
      const py0 = topH + 14
      const py1 = h - 26
      const Y = (v: number) => py0 + ((1 - v) / 2) * (py1 - py0)
      ctx.strokeStyle = C.grid
      ctx.lineWidth = 1
      for (let nm = -200; nm <= 200; nm += 100) {
        ctx.beginPath()
        ctx.moveTo(X(nm), py0)
        ctx.lineTo(X(nm), py1)
        ctx.stroke()
        label(ctx, `${nm}`, X(nm), py1 + 10, { size: 10, color: C.muted, align: 'center' })
      }
      ctx.beginPath()
      ctx.moveTo(X(-WIN / 2), Y(0))
      ctx.lineTo(X(WIN / 2), Y(0))
      ctx.stroke()
      label(ctx, 'position (nm)', X(150), py1 + 10, { size: 10, color: C.muted, align: 'center' })
      // energy density (exchange = anisotropy at every point of the optimal wall)
      ctx.beginPath()
      ctx.moveTo(X(-WIN / 2), Y(0))
      for (let px = 0; px <= w - 2 * pad; px += 2) {
        const nm = -WIN / 2 + (px / (w - 2 * pad)) * WIN
        const th = 2 * Math.atan(Math.exp((nm - s.x0) / delta))
        ctx.lineTo(pad + px, Y(Math.sin(th) ** 2))
      }
      ctx.lineTo(X(WIN / 2), Y(0))
      ctx.fillStyle = 'rgba(240,180,41,0.25)'
      ctx.fill()
      // m_y profile
      ctx.beginPath()
      for (let px = 0; px <= w - 2 * pad; px += 2) {
        const nm = -WIN / 2 + (px / (w - 2 * pad)) * WIN
        const th = 2 * Math.atan(Math.exp((nm - s.x0) / delta))
        const y = Y(Math.cos(th))
        if (px === 0) ctx.moveTo(pad + px, y)
        else ctx.lineTo(pad + px, y)
      }
      ctx.strokeStyle = '#e6edf3'
      ctx.lineWidth = 2
      ctx.stroke()
      label(ctx, '— m_y = cos θ', pad + 4, py0 + 6, { size: 11, color: '#e6edf3' })
      label(ctx, '▇ energy density ∝ sin²θ', pad + 4, py0 + 22, { size: 11, color: C.amber })
    },
    isNarrow() ? 1.05 : 0.6,
    560,
    300,
  )

  return (
    <>
      <div className="canvas-wrap">
        <canvas ref={ref} />
      </div>
      <div className="readouts">
        <div>
          <b>{delta.toFixed(1)} nm</b>
          <span>δ = √(A/K)</span>
        </div>
        <div>
          <b>{width.toFixed(0)} nm</b>
          <span>wall width πδ</span>
        </div>
        <div>
          <b>≈ {Math.round(width / LATTICE_NM)}</b>
          <span>atoms across the wall</span>
        </div>
        <div>
          <b>{sigma.toFixed(1)} mJ/m²</b>
          <span>wall energy 4√(AK)</span>
        </div>
      </div>
      <div className="controls">
        <div className="seg" role="group" aria-label="Wall type">
          <button className={type === 'bloch' ? 'on' : ''} onClick={() => setType('bloch')}>
            Bloch wall (bulk)
          </button>
          <button className={type === 'neel' ? 'on' : ''} onClick={() => setType('neel')}>
            Néel wall (thin film)
          </button>
        </div>
        <label className="slider">
          <span>Exchange stiffness A = {aM.toFixed(2)} × Fe</span>
          <DragSlider min={0.25} max={4} step={0.05} value={aM} onChange={(v) => {
              setAM(v)
              if (v >= 1.3) emit('wall', 'abig')
            }} />
        </label>
        <label className="slider">
          <span>Anisotropy K = {kM.toFixed(2)} × Fe</span>
          <DragSlider min={0.25} max={4} step={0.05} value={kM} onChange={(v) => {
              setKM(v)
              if (v >= 1.3) emit('wall', 'kbig')
            }} />
        </label>
        <label className="slider">
          <span>Applied field (along ↑) {hf.toFixed(2)}</span>
          <DragSlider min={-1} max={1} step={0.05} value={hf} onChange={(v) => {
              setHf(v)
              if (v >= 0.2) emit('wall', 'field')
            }} />
        </label>
        <label className="check">
          <input type="checkbox" checked={pin} onChange={(e) => setPin(e.target.checked)} /> Crystal defects (pinning sites)
        </label>
        <button
          onClick={() => {
            setAM(1)
            setKM(1)
            setHf(0)
            st.current.x0 = 0
          }}
        >
          Reset to iron
        </button>
      </div>
    </>
  )
}
