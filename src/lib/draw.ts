export const C = {
  bg: '#0a0e16',
  grid: '#1c2636',
  axis: '#3a4a63',
  text: '#e6edf3',
  muted: '#8b98a9',
  north: '#ef5350',
  south: '#42a5f5',
  field: '#7aa2f7',
  amber: '#f0b429',
  green: '#3fb950',
  purple: '#bc8cff',
  teal: '#39d0c4',
}

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

export function clear(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, w, h)
}

export function arrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
  head = 8,
) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 0.5) return
  const ux = dx / len
  const uy = dy / len
  const hl = Math.min(head, len * 0.55)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2 - ux * hl * 0.8, y2 - uy * hl * 0.8)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - ux * hl - uy * hl * 0.5, y2 - uy * hl + ux * hl * 0.5)
  ctx.lineTo(x2 - ux * hl + uy * hl * 0.5, y2 - uy * hl - ux * hl * 0.5)
  ctx.closePath()
  ctx.fill()
}

export interface LabelOpts {
  color?: string
  size?: number
  align?: CanvasTextAlign
  baseline?: CanvasTextBaseline
  weight?: number
  bg?: string
}

export function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, o: LabelOpts = {}) {
  const size = o.size ?? 13
  ctx.font = `${o.weight ?? 500} ${size}px ${FONT}`
  ctx.textAlign = o.align ?? 'left'
  ctx.textBaseline = o.baseline ?? 'middle'
  if (o.bg) {
    const m = ctx.measureText(s).width
    const left = ctx.textAlign === 'center' ? x - m / 2 : ctx.textAlign === 'right' || ctx.textAlign === 'end' ? x - m : x
    const top = ctx.textBaseline === 'top' ? y : ctx.textBaseline === 'bottom' ? y - size : y - size / 2
    ctx.fillStyle = o.bg
    ctx.fillRect(left - 5, top - 3, m + 10, size + 6)
  }
  ctx.fillStyle = o.color ?? C.text
  ctx.fillText(s, x, y)
}

/** Small fast deterministic RNG (xorshift32), returns floats in [0, 1). */
export function makeRng(seed = 12345) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s >>>= 0
    s ^= s >>> 17
    s ^= s << 5
    s >>>= 0
    return s / 4294967296
  }
}

export function mixColor(weights: [number, [number, number, number]][]) {
  let r = 0
  let g = 0
  let b = 0
  let t = 0
  for (const [wgt, c] of weights) {
    r += wgt * c[0]
    g += wgt * c[1]
    b += wgt * c[2]
    t += wgt
  }
  if (t <= 0) return 'rgb(200,200,200)'
  return `rgb(${Math.round(r / t)},${Math.round(g / t)},${Math.round(b / t)})`
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
