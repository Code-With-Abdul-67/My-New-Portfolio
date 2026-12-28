import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

export interface MagnetProps {
  children: ReactNode
  className?: string
  strength?: number
  maxOffset?: number
}

/**
 * Tactile spring-pull wrapper for rounded CTA buttons. Zero rAF overhead at rest.
 */
export default function Magnet({
  children,
  className,
  strength = 0.24,
  maxOffset = 12,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const dx = Math.max(
      -maxOffset,
      Math.min(maxOffset, (e.clientX - (r.left + r.width / 2)) * strength),
    )
    const dy = Math.max(
      -maxOffset,
      Math.min(maxOffset, (e.clientY - (r.top + r.height / 2)) * strength),
    )
    el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`
  }

  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transition = 'transform 520ms cubic-bezier(0.22, 1.4, 0.36, 1)'
    el.style.transform = 'translate3d(0, 0, 0)'
  }

  return (
    <div
      ref={ref}
      className={className}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ display: 'inline-flex', willChange: 'transform' }}
    >
      {children}
    </div>
  )
}
