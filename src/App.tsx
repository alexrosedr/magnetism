import { useEffect, useRef, useState } from 'react'

const W = 800
const H = 500
const CX = W / 2
const CY = H / 2

type Vec = { x: number; y: number }

// Field of a point dipole with moment angle `a` (radians), softened near the core.
function field(p: Vec, a: number): Vec {
  const dx = p.x - CX
  const dy = p.y - CY
  const r2 = dx * dx + dy * dy + 400
  const r = Math.sqrt(r2)
  const mx = Math.cos(a)
  const my = Math.sin(a)
  const mdotr = (mx * dx + my * dy) / r
  const k = 1 / (r2 * r)
  return { x: k * (3 * mdotr * (dx / r) - mx), y: k * (3 * mdotr * (dy / r) - my) }
}

function draw(ctx: CanvasRenderingContext2D, angle: number, lines: number, needles: boolean) {
  ctx.clearRect(0, 0, W, H)

  if (needles) {
    for (let x = 40; x < W; x += 50) {
      for (let y = 40; y < H; y += 50) {
        const f = field({ x, y }, angle)
        const mag = Math.hypot(f.x, f.y)
        if (!mag || Math.hypot(x - CX, y - CY) < 70) continue
        const ux = f.x / mag
        const uy = f.y / mag
        ctx.strokeStyle = '#30363d'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(x - ux * 10, y - uy * 10)
        ctx.lineTo(x + ux * 10, y + uy * 10)
        ctx.stroke()
        ctx.fillStyle = '#f85149'
        ctx.beginPath()
        ctx.arc(x + ux * 10, y + uy * 10, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // Field lines: integrate from points around the magnet in both directions.
  ctx.strokeStyle = '#58a6ff'
  ctx.lineWidth = 1.3
  for (let i = 0; i < lines; i++) {
    const t = (i / lines) * Math.PI * 2
    for (const dir of [1, -1]) {
      let p: Vec = { x: CX + Math.cos(t) * 55, y: CY + Math.sin(t) * 55 }
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      for (let s = 0; s < 600; s++) {
        const f = field(p, angle)
        const m = Math.hypot(f.x, f.y)
        if (!m) break
        p = { x: p.x + (dir * f.x / m) * 4, y: p.y + (dir * f.y / m) * 4 }
        if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) break
        if (Math.hypot(p.x - CX, p.y - CY) < 40) break
        ctx.lineTo(p.x, p.y)
      }
      ctx.stroke()
    }
  }

  // Bar magnet
  ctx.save()
  ctx.translate(CX, CY)
  ctx.rotate(angle)
  ctx.fillStyle = '#f85149'
  ctx.fillRect(0, -16, 40, 32)
  ctx.fillStyle = '#58a6ff'
  ctx.fillRect(-40, -16, 40, 32)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 18px system-ui'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('N', 20, 0)
  ctx.fillText('S', -20, 0)
  ctx.restore()
}

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [deg, setDeg] = useState(0)
  const [lines, setLines] = useState(12)
  const [needles, setNeedles] = useState(true)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) draw(ctx, (deg * Math.PI) / 180, lines, needles)
  }, [deg, lines, needles])

  const onPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W - CX
    const y = ((e.clientY - r.top) / r.height) * H - CY
    setDeg(Math.round((Math.atan2(y, x) * 180) / Math.PI))
  }

  return (
    <div className="app">
      <h1>Magnetism – bar magnet field</h1>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        onPointerDown={onPointer}
        onPointerMove={onPointer}
      />
      <div className="controls">
        <label>
          Angle {deg}°
          <input type="range" min={-180} max={180} value={deg} onChange={(e) => setDeg(+e.target.value)} />
        </label>
        <label>
          Field lines {lines}
          <input type="range" min={4} max={32} value={lines} onChange={(e) => setLines(+e.target.value)} />
        </label>
        <label>
          <input type="checkbox" checked={needles} onChange={(e) => setNeedles(e.target.checked)} />
          Compass needles
        </label>
      </div>
      <p>Drag on the canvas to rotate the magnet.</p>
    </div>
  )
}
