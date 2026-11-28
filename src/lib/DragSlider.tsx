import { useRef } from 'react'
import type { KeyboardEvent, PointerEvent as RPointerEvent } from 'react'

interface Props {
  min: number
  max: number
  step?: number
  value: number
  onChange: (v: number) => void
  label?: string
}

const THUMB = 26

/**
 * Slider that only reacts to a real drag of its thumb: touching or tapping the track does nothing,
 * and grabbing the thumb never makes it jump (the value changes relative to where it was grabbed).
 * Keyboard arrows / Home / End still work.
 */
export default function DragSlider({ min, max, step = 1, value, onChange, label }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const grab = useRef<{ x: number; value: number; moved: boolean } | null>(null)
  const frac = max > min ? (value - min) / (max - min) : 0

  const snap = (v: number) => {
    const n = Math.round((v - min) / step) * step + min
    return Math.min(max, Math.max(min, +n.toFixed(6)))
  }

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    grab.current = { x: e.clientX, value, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.stopPropagation()
  }
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const g = grab.current
    const r = track.current?.getBoundingClientRect()
    if (!g || !r) return
    const dx = e.clientX - g.x
    if (!g.moved && Math.abs(dx) < 4) return // a plain touch never changes the value
    g.moved = true
    const usable = r.width - THUMB
    if (usable <= 0) return
    const v = snap(g.value + (dx / usable) * (max - min))
    if (v !== value) onChange(v)
  }
  const onUp = () => {
    grab.current = null
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = (max - min) / 10
    const map: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big }
    if (e.key in map) {
      e.preventDefault()
      onChange(snap(value + map[e.key]))
    } else if (e.key === 'Home') {
      e.preventDefault()
      onChange(min)
    } else if (e.key === 'End') {
      e.preventDefault()
      onChange(max)
    }
  }

  return (
    <div className="dslider" ref={track}>
      <div className="dslider-rail" />
      <div className="dslider-fill" style={{ width: `calc(${frac} * (100% - ${THUMB}px) + ${THUMB / 2}px)` }} />
      <div
        className="dslider-thumb"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        style={{ left: `calc(${frac} * (100% - ${THUMB}px))` }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      />
    </div>
  )
}
