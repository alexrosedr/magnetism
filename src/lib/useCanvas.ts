import { useEffect, useLayoutEffect, useRef } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'

export type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void

/**
 * Animated, responsive, HiDPI canvas. The canvas fills its parent's width; height = width * aspect
 * (clamped). `draw` is called every animation frame with sizes in CSS pixels.
 */
export function useCanvas(draw: DrawFn, aspect: number, maxHeight = 560, minHeight = 200) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  useLayoutEffect(() => {
    drawRef.current = draw
  })

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let w = 0
    let h = 0
    let raf = 0
    const start = performance.now()
    let last = start

    const resize = () => {
      const parent = canvas.parentElement
      const cw = Math.max(240, Math.floor(parent ? parent.clientWidth : 600))
      if (cw === w) return
      w = cw
      h = Math.round(Math.max(minHeight, Math.min(maxHeight, cw * aspect)))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      drawRef.current(ctx, w, h, (now - start) / 1000, dt)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [aspect, maxHeight, minHeight])

  return ref
}

export function evtPos(e: RPointerEvent<HTMLCanvasElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}

export function isNarrow() {
  return typeof window !== 'undefined' && window.innerWidth < 640
}
