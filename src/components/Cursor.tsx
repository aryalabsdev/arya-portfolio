import { useEffect, useRef, useState } from 'react'

interface CursorProps {
  enabled: boolean
}

/**
 * Small crosshair cursor for precise pointers. The native cursor is hidden
 * only on `(pointer: fine)` devices, and never under reduced motion.
 */
export function Cursor({ enabled }: CursorProps) {
  const [fine] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches,
  )
  const dotRef = useRef<HTMLSpanElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!enabled || !fine) return
    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring || !label) return

    document.body.classList.add('has-custom-cursor')

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let ringX = targetX
    let ringY = targetY
    let frame = 0
    let visible = false

    const render = () => {
      ringX += (targetX - ringX) * 0.2
      ringY += (targetY - ringY) * 0.2
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`
      frame = window.requestAnimationFrame(render)
    }

    const show = () => {
      if (visible) return
      visible = true
      ring.classList.add('is-visible')
    }

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX
      targetY = event.clientY
      show()
    }

    const onOver = (event: PointerEvent) => {
      const node = event.target as HTMLElement | null
      const hit = node?.closest<HTMLElement>('a, button, [data-cursor]')
      if (!hit) {
        ring.classList.remove('is-hover')
        label.textContent = ''
        return
      }
      const text =
        hit.getAttribute('data-cursor') ||
        (hit.tagName === 'A' ? 'OPEN' : 'SELECT')
      label.textContent = text
      ring.classList.add('is-hover')
    }

    const onDown = () => ring.classList.add('is-down')
    const onUp = () => ring.classList.remove('is-down')
    const onLeave = () => {
      visible = false
      ring.classList.remove('is-visible')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.documentElement.addEventListener('pointerleave', onLeave)
    frame = window.requestAnimationFrame(render)

    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.cancelAnimationFrame(frame)
    }
  }, [enabled, fine])

  if (!enabled || !fine) return null

  return (
    <div className="cursor" aria-hidden="true">
      <span className="cursor__dot" ref={dotRef} />
      <span className="cursor__ring" ref={ringRef}>
        <span className="cursor__label" ref={labelRef} />
      </span>
    </div>
  )
}
