import { useState } from 'react'
import DragSlider from '../lib/DragSlider'
import { emit } from '../kids/progress'
import { useCanvas, isNarrow } from '../lib/useCanvas'
import { C, arrow, clear, label, makeRng } from '../lib/draw'

type Mode = 'ferro' | 'antiferro' | 'ferri' | 'para' | 'magnon'

const MODES: { id: Mode; name: string; ex: string; J: number; mB: number; text: string }[] = [
  {
    id: 'ferro',
    name: 'Ferromagnet',
    ex: 'Fe, Co, Ni, Gd',
    J: 1,
    mB: 1,
    text: 'Exchange coupling J > 0 favours parallel neighbours. All moments add up: a large net magnetization even with no applied field.',
  },
  {
    id: 'antiferro',
    name: 'Antiferromagnet',
    ex: 'Cr, MnO, NiO, hematite',
    J: -1,
    mB: 1,
    text: 'J < 0 favours antiparallel neighbours. Two equal sublattices cancel exactly – strongly ordered, yet zero net magnetization.',
  },
  {
    id: 'ferri',
    name: 'Ferrimagnet',
    ex: 'magnetite Fe₃O₄, ferrites',
    J: -1,
    mB: 0.5,
    text: 'Antiparallel like an antiferromagnet, but the two sublattices carry different moments, so they only partly cancel. Lodestone – the first known magnet – is a ferrimagnet.',
  },
  {
    id: 'para',
    name: 'Paramagnet',
    ex: 'Al, liquid O₂, Gd above 292 K',
    J: 0,
    mB: 1,
    text: 'Atoms have moments but no (or too weak) coupling: thermal motion randomizes them. A field aligns them only partly; remove it and the order is gone (Curie law, M ∝ B/T).',
  },
  {
    id: 'magnon',
    name: 'Spin wave',
    ex: 'magnon in a ferromagnet',
    J: 1,
    mB: 1,
    text: 'The lowest-energy excitation of a ferromagnet is not one flipped spin but a wave of small precessing tilts shared by all spins – a magnon (quantum of a spin wave). Magnons are what thermally destroy order as T approaches Tc.',
  },
]

interface Sim {
  cols: number
  rows: number
  th: Float64Array
  mu: Float64Array
  rnd: () => number
  mode: Mode
}

function init(sim: Sim, mode: Mode) {
  const m = MODES.find((x) => x.id === mode)!
  sim.mode = mode
  for (let r = 0; r < sim.rows; r++) {
    for (let c = 0; c < sim.cols; c++) {
      const i = r * sim.cols + c
      const B = (r + c) % 2 === 1
      sim.mu[i] = B ? m.mB : 1
      if (mode === 'para') sim.th[i] = sim.rnd() * Math.PI * 2
      else if ((mode === 'antiferro' || mode === 'ferri') && B) sim.th[i] = -Math.PI / 2
      else sim.th[i] = Math.PI / 2
    }
  }
}

export default function LatticeLevel() {
  const [sim] = useState<Sim>(() => {
    const cols = isNarrow() ? 8 : 12
    const rows = isNarrow() ? 8 : 6 // must be even: periodic boundaries + two sublattices
    const s: Sim = { cols, rows, th: new Float64Array(cols * rows), mu: new Float64Array(cols * rows), rnd: makeRng(99), mode: 'ferro' }
    init(s, 'ferro')
    return s
  })
  const [mode, setMode] = useState<Mode>('ferro')
  const [T, setT] = useState(0.15)
  const [hf, setHf] = useState(0)
  const info = MODES.find((m) => m.id === mode)!

  const ref = useCanvas(
    (ctx, w, h, t) => {
      const { cols, rows, th, mu, rnd } = sim
      const J = info.J
      // Metropolis Monte Carlo for planar (XY) classical spins
      if (mode !== 'magnon') {
        const steps = cols * rows * 2
        for (let n = 0; n < steps; n++) {
          const i = (rnd() * cols * rows) | 0
          const r = (i / cols) | 0
          const c = i % cols
          const nb = [r * cols + ((c + 1) % cols), r * cols + ((c - 1 + cols) % cols), ((r + 1) % rows) * cols + c, ((r - 1 + rows) % rows) * cols + c]
          const old = th[i]
          const nw = old + (rnd() - 0.5) * 1.1
          let e0 = -hf * mu[i] * Math.sin(old)
          let e1 = -hf * mu[i] * Math.sin(nw)
          for (const j of nb) {
            e0 -= J * mu[i] * mu[j] * Math.cos(old - th[j])
            e1 -= J * mu[i] * mu[j] * Math.cos(nw - th[j])
          }
          const dE = e1 - e0
          if (dE <= 0 || (T > 0.001 && rnd() < Math.exp(-dE / T))) th[i] = nw
        }
      }

      clear(ctx, w, h)
      const top = 30
      const cw = w / cols
      const ch = (h - top) / rows
      const cell = Math.min(cw, ch)
      const R = cell * 0.12
      // bonds
      ctx.strokeStyle = '#1f2a3c'
      ctx.lineWidth = 2
      for (let r = 0; r < rows; r++) {
        ctx.beginPath()
        ctx.moveTo(cw / 2, top + ch * (r + 0.5))
        ctx.lineTo(w - cw / 2, top + ch * (r + 0.5))
        ctx.stroke()
      }
      for (let c = 0; c < cols; c++) {
        ctx.beginPath()
        ctx.moveTo(cw * (c + 0.5), top + ch / 2)
        ctx.lineTo(cw * (c + 0.5), h - ch / 2)
        ctx.stroke()
      }
      let Mx = 0
      let My = 0
      let Mtot = 0
      const tilt = 0.45
      const k = (2 * Math.PI) / cols
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const x = cw * (c + 0.5)
          const y = top + ch * (r + 0.5)
          const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R)
          g.addColorStop(0, '#d6dde8')
          g.addColorStop(1, '#4a566b')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(x, y, R, 0, Math.PI * 2)
          ctx.fill()
          const L = cell * 0.62 * mu[i]
          const isB = (r + c) % 2 === 1
          const col = mode === 'antiferro' || mode === 'ferri' ? (isB ? C.south : C.north) : C.north
          if (mode === 'magnon') {
            const phi = k * c - 2.2 * t
            const ex = Math.sin(tilt) * L
            const ey = Math.sin(tilt) * L * 0.35
            const cy = y - Math.cos(tilt) * L * 0.6
            ctx.strokeStyle = 'rgba(57,208,196,0.35)'
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.ellipse(x, cy, ex, ey, 0, 0, Math.PI * 2)
            ctx.stroke()
            const tx = x + ex * Math.cos(phi)
            const ty = cy + ey * Math.sin(phi)
            arrow(ctx, x, y + L * 0.4, tx, ty, col, 2.4, 8)
          } else {
            const dx = Math.cos(th[i]) * L
            const dy = -Math.sin(th[i]) * L
            arrow(ctx, x - dx / 2, y - dy / 2, x + dx / 2, y + dy / 2, col, 3, 10)
            Mx += mu[i] * Math.cos(th[i])
            My += mu[i] * Math.sin(th[i])
          }
          Mtot += mu[i]
        }
      }
      if (mode === 'magnon') {
        // connect the arrow tips of one row to show the wave
        for (let r = 0; r < rows; r += 2) {
          ctx.strokeStyle = C.teal
          ctx.lineWidth = 1.5
          ctx.beginPath()
          for (let c = 0; c < cols; c++) {
            const L = cell * 0.62
            const phi = k * c - 2.2 * t
            const x = cw * (c + 0.5) + Math.sin(tilt) * L * Math.cos(phi)
            const y = top + ch * (r + 0.5) - Math.cos(tilt) * L * 0.6 + Math.sin(tilt) * L * 0.35 * Math.sin(phi)
            if (c === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
      } else {
        const m = Math.hypot(Mx, My) / Mtot
        label(ctx, `net magnetization M = ${m.toFixed(2)}`, 10, 15, { size: 13, weight: 700 })
        const a = Math.atan2(My, Mx)
        const len = 8 + 26 * m
        const ax = 250
        arrow(ctx, ax - (Math.cos(a) * len) / 2, 15 + (Math.sin(a) * len) / 2, ax + (Math.cos(a) * len) / 2, 15 - (Math.sin(a) * len) / 2, C.amber, 3, 8)
      }
      if (mode === 'magnon') label(ctx, 'each moment precesses; the phase advances from atom to atom', 10, 15, { size: 12, color: C.teal })
    },
    isNarrow() ? 1.1 : 0.56,
    560,
    260,
  )

  return (
    <>
      <div className="controls">
        <div className="seg wrap" role="group" aria-label="Type of magnetic order">
          {MODES.map((m) => (
            <button
              key={m.id}
              className={mode === m.id ? 'on' : ''}
              onClick={() => {
                init(sim, m.id)
                setMode(m.id)
                if (m.id === 'antiferro') emit('lattice', 'antiferro')
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>
      <div className="canvas-wrap">
        <canvas ref={ref} />
      </div>
      <p className="caption">
        <b>{info.name}</b> <span className="muted">(e.g. {info.ex})</span> – {info.text}
      </p>
      {mode !== 'magnon' && (
        <div className="controls">
          <label className="slider">
            <span>Temperature k·T = {T.toFixed(2)} |J|</span>
            <DragSlider min={0} max={3} step={0.05} value={T} onChange={(v) => {
                setT(v)
                if (v >= 1) emit('lattice', 'hot')
              }} />
          </label>
          <label className="slider">
            <span>Applied field (↑) {hf.toFixed(2)}</span>
            <DragSlider min={-1} max={1} step={0.05} value={hf} onChange={(v) => {
                setHf(v)
                if (mode === 'para' && v !== 0) emit('lattice', 'paraField')
              }} />
          </label>
          <button onClick={() => init(sim, mode)}>Reset order</button>
        </div>
      )}
    </>
  )
}
