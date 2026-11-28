import { useState } from 'react'
import DragSlider from '../lib/DragSlider'
import { emit } from '../kids/progress'
import { useCanvas, isNarrow } from '../lib/useCanvas'
import { C, clear, label, makeRng } from '../lib/draw'

const N = 128
const NN = N * N
const MASK = N - 1
/** Exact critical temperature of the 2D square-lattice Ising model (Onsager), in units of J/k_B. */
const TC = 2 / Math.log(1 + Math.SQRT2)
const HMAX = 3
const HIST = 1600
const UP = 0xff5f66e8 // ABGR (little-endian) for #e8665f
const DOWN = 0xffe08f4f // #4f8fe0

interface Sim {
  s: Int8Array
  rnd: () => number
  tr: number
  h: number
  speed: number
  auto: boolean
  anneal: boolean
  phase: number
  M: number
  hist: Float32Array
  hn: number
  frame: number
  img: ImageData | null
  off: HTMLCanvasElement | null
}

function createSim(): Sim {
  const rnd = makeRng(2024)
  const s = new Int8Array(NN)
  for (let i = 0; i < NN; i++) s[i] = rnd() < 0.5 ? 1 : -1
  return { s, rnd, tr: 0.6, h: 0, speed: 3, auto: false, anneal: false, phase: 0, M: 0, hist: new Float32Array(HIST * 2), hn: 0, frame: 0, img: null, off: null }
}

function metropolis(sim: Sim) {
  const T = sim.tr * TC
  const { s, rnd } = sim
  const table = new Float64Array(10)
  for (let k = 0; k < 10; k++) {
    const si = k >= 5 ? 1 : -1
    const sum = (k % 5) * 2 - 4
    table[k] = Math.exp((-2 * si * (sum + sim.h)) / T)
  }
  const attempts = sim.speed * NN
  for (let n = 0; n < attempts; n++) {
    const idx = (rnd() * NN) | 0
    const x = idx & MASK
    const y = idx >> 7
    const sum = s[y * N + ((x + 1) & MASK)] + s[y * N + ((x - 1) & MASK)] + s[((y + 1) & MASK) * N + x] + s[((y - 1) & MASK) * N + x]
    const si = s[idx]
    const p = table[(si > 0 ? 5 : 0) + ((sum + 4) >> 1)]
    if (p >= 1 || rnd() < p) s[idx] = -si as -1 | 1
  }
  let m = 0
  for (let i = 0; i < NN; i++) m += s[i]
  sim.M = m / NN
}

export default function DomainsLevel() {
  const [sim] = useState(createSim)
  const [tr, setTr] = useState(sim.tr)
  const [hf, setHf] = useState(0)
  const [speed, setSpeed] = useState(3)
  const [auto, setAuto] = useState(false)
  const [anneal, setAnneal] = useState(false)

  const latticeRef = useCanvas(
    (ctx, w, h, _t, dt) => {
      if (sim.anneal) {
        sim.tr = Math.max(0.35, sim.tr - dt * 0.11)
        if (sim.tr <= 0.35) {
          sim.anneal = false
          setAnneal(false)
          setTr(0.35)
        }
      }
      if (sim.auto) {
        sim.phase += (sim.speed * 2 * Math.PI) / 1800
        sim.h = HMAX * Math.sin(sim.phase)
      }
      metropolis(sim)
      const k = sim.hn % HIST
      sim.hist[2 * k] = sim.h
      sim.hist[2 * k + 1] = sim.M
      sim.hn++
      sim.frame++
      if (sim.frame % 6 === 0) {
        if (sim.anneal) setTr(Math.round(sim.tr * 100) / 100)
        if (sim.auto) setHf(Math.round(sim.h * 100) / 100)
      }

      if (!sim.off) {
        sim.off = document.createElement('canvas')
        sim.off.width = N
        sim.off.height = N
      }
      const octx = sim.off.getContext('2d')
      if (!octx) return
      if (!sim.img) sim.img = octx.createImageData(N, N)
      const px = new Uint32Array(sim.img.data.buffer)
      for (let i = 0; i < NN; i++) px[i] = sim.s[i] > 0 ? UP : DOWN
      octx.putImageData(sim.img, 0, 0)

      clear(ctx, w, h)
      const side = Math.min(w, h)
      const ox = (w - side) / 2
      const oy = (h - side) / 2
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(sim.off, ox, oy, side, side)
      label(ctx, `T = ${sim.tr.toFixed(2)} Tc   h = ${sim.h >= 0 ? '+' : ''}${sim.h.toFixed(2)}   M = ${sim.M >= 0 ? '+' : ''}${sim.M.toFixed(2)}`, ox + 8, oy + 16, {
        size: 12,
        bg: 'rgba(10,14,22,0.8)',
      })
      label(ctx, '■ spin up', ox + 8, oy + side - 16, { size: 12, color: '#ffb3ae', bg: 'rgba(10,14,22,0.8)' })
      label(ctx, '■ spin down', ox + 88, oy + side - 16, { size: 12, color: '#a9cbff', bg: 'rgba(10,14,22,0.8)' })
    },
    1,
    520,
    240,
  )

  const plotRef = useCanvas(
    (ctx, w, h) => {
      clear(ctx, w, h)
      const pl = 42
      const pr = 12
      const pt = 26
      const pb = 34
      const X = (v: number) => pl + ((v + HMAX) / (2 * HMAX)) * (w - pl - pr)
      const Y = (v: number) => pt + ((1 - v) / 2) * (h - pt - pb)
      ctx.strokeStyle = C.grid
      ctx.lineWidth = 1
      for (let v = -HMAX; v <= HMAX; v++) {
        ctx.beginPath()
        ctx.moveTo(X(v), pt)
        ctx.lineTo(X(v), h - pb)
        ctx.stroke()
        label(ctx, `${v}`, X(v), h - pb + 12, { size: 11, color: C.muted, align: 'center' })
      }
      for (const v of [-1, -0.5, 0, 0.5, 1]) {
        ctx.beginPath()
        ctx.moveTo(pl, Y(v))
        ctx.lineTo(w - pr, Y(v))
        ctx.stroke()
        label(ctx, `${v}`, pl - 6, Y(v), { size: 11, color: C.muted, align: 'right' })
      }
      ctx.strokeStyle = C.axis
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(X(0), pt)
      ctx.lineTo(X(0), h - pb)
      ctx.moveTo(pl, Y(0))
      ctx.lineTo(w - pr, Y(0))
      ctx.stroke()
      label(ctx, 'applied field h (units of J)', (pl + w - pr) / 2, h - 8, { size: 11, color: C.muted, align: 'center' })
      label(ctx, 'magnetization M', pl, 12, { size: 11, color: C.muted })
      label(ctx, sim.tr < 1 ? 'Ferromagnetic (T < Tc)' : 'Paramagnetic (T > Tc)', w - pr, 12, {
        size: 12,
        weight: 700,
        align: 'right',
        color: sim.tr < 1 ? C.amber : C.teal,
      })

      const n = Math.min(sim.hn, HIST)
      const start = sim.hn - n
      const chunk = 80
      for (let c = 0; c < n - 1; c += chunk) {
        ctx.strokeStyle = `rgba(240,180,41,${0.15 + 0.85 * ((c + chunk) / n)})`
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let i = c; i <= Math.min(n - 1, c + chunk); i++) {
          const k = (start + i) % HIST
          const x = X(sim.hist[2 * k])
          const y = Y(sim.hist[2 * k + 1])
          if (i === c) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(X(sim.h), Y(sim.M), 5, 0, Math.PI * 2)
      ctx.fill()
    },
    isNarrow() ? 0.75 : 0.62,
    400,
    220,
  )

  const set = {
    tr: (v: number) => {
      if (v >= 1.3) emit('domains', 'hot')
      sim.tr = v
      sim.anneal = false
      setAnneal(false)
      setTr(v)
    },
    h: (v: number) => {
      sim.h = v
      sim.auto = false
      setAuto(false)
      setHf(v)
    },
  }

  return (
    <>
      <div className="two-col">
        <div className="canvas-wrap">
          <canvas ref={latticeRef} />
        </div>
        <div className="canvas-wrap">
          <canvas ref={plotRef} />
        </div>
      </div>
      <div className="controls">
        <label className="slider">
          <span>
            Temperature {tr.toFixed(2)} × T<sub>c</sub>
          </span>
          <DragSlider min={0.1} max={2} step={0.01} value={tr} onChange={set.tr} />
        </label>
        <label className="slider">
          <span>Applied field h = {hf.toFixed(2)}</span>
          <DragSlider min={-HMAX} max={HMAX} step={0.05} value={hf} onChange={set.h} />
        </label>
        <label className="slider">
          <span>Simulation speed {speed}</span>
          <DragSlider
            min={1}
            max={8}
            value={speed}
            onChange={(v) => {
              sim.speed = v
              setSpeed(v)
            }}
          />
        </label>
      </div>
      <div className="controls">
        <button
          className={anneal ? 'on' : ''}
          onClick={() => {
            emit('domains', 'cool')
            sim.tr = 1.6
            sim.anneal = true
            sim.auto = false
            sim.h = 0
            setAuto(false)
            setHf(0)
            setAnneal(true)
            setTr(1.6)
          }}
        >
          ❄ Cool through the Curie point
        </button>
        <button
          className={auto ? 'on' : ''}
          onClick={() => {
            sim.auto = !sim.auto
            if (sim.auto) {
              emit('domains', 'hyst')
              sim.phase = Math.asin(Math.max(-1, Math.min(1, sim.h / HMAX)))
              if (sim.tr > 0.8) {
                sim.tr = 0.55
                setTr(0.55)
              }
              sim.anneal = false
              setAnneal(false)
            }
            setAuto(sim.auto)
          }}
        >
          ↻ Hysteresis loop (sweep h)
        </button>
        <button
          onClick={() => {
            for (let i = 0; i < NN; i++) sim.s[i] = sim.rnd() < 0.5 ? 1 : -1
            sim.hn = 0
          }}
        >
          Randomize spins
        </button>
        <button
          onClick={() => {
            sim.s.fill(1)
            sim.hn = 0
          }}
        >
          All spins up
        </button>
        <button onClick={() => (sim.hn = 0)}>Clear plot</button>
      </div>
      <WhyDomains />
    </>
  )
}

function WhyDomains() {
  const loops = (cx: number, cy: number, rx: number, ry: number, n: number) =>
    Array.from({ length: n }, (_, i) => <ellipse key={i} cx={cx} cy={cy} rx={rx * (0.55 + i * 0.25)} ry={ry * (0.6 + i * 0.35)} fill="none" stroke="#7aa2f7" strokeOpacity={0.6} />)
  return (
    <figure className="why">
      <figcaption>Why does a real magnet split into domains?</figcaption>
      <div className="why-grid">
        <div>
          <svg viewBox="0 0 160 120" role="img" aria-label="Single domain with a large external stray field">
            {loops(80, 60, 70, 42, 3)}
            <rect x="35" y="45" width="90" height="30" fill="#e8665f" />
            <path d="M48 60 H108" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
            <defs>
              <marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 z" fill="#fff" />
              </marker>
            </defs>
          </svg>
          <p>
            <b>One domain:</b> big stray field outside – costs a lot of magnetostatic energy.
          </p>
        </div>
        <div>
          <svg viewBox="0 0 160 120" role="img" aria-label="Two antiparallel domains with a smaller stray field">
            {loops(80, 60, 52, 22, 2)}
            <rect x="35" y="40" width="90" height="20" fill="#e8665f" />
            <rect x="35" y="60" width="90" height="20" fill="#4f8fe0" />
            <path d="M50 50 H105" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
            <path d="M110 70 H55" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
            <line x1="35" y1="60" x2="125" y2="60" stroke="#f0b429" strokeWidth="2" strokeDasharray="4 3" />
          </svg>
          <p>
            <b>Two domains:</b> stray field mostly cancels, but the <span className="amber">domain wall</span> costs energy.
          </p>
        </div>
        <div>
          <svg viewBox="0 0 160 120" role="img" aria-label="Closure domains with almost no stray field">
            <polygon points="40,20 120,20 80,60" fill="#e8665f" />
            <polygon points="120,20 120,100 80,60" fill="#7c6cd8" />
            <polygon points="120,100 40,100 80,60" fill="#4f8fe0" />
            <polygon points="40,100 40,20 80,60" fill="#3fb98a" />
            <path d="M62 32 H98" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
            <path d="M108 42 V78" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
            <path d="M98 88 H62" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
            <path d="M52 78 V42" stroke="#fff" strokeWidth="3" markerEnd="url(#ah)" />
          </svg>
          <p>
            <b>Closure domains:</b> flux stays inside – almost no stray field. Typical in soft iron.
          </p>
        </div>
      </div>
    </figure>
  )
}
