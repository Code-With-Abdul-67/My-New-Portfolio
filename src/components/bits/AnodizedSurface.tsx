import { useCallback, type HTMLAttributes, type PointerEvent as ReactPointerEvent } from 'react'

export interface AnodizedSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  disableSheen?: boolean
}

/**
 * Tactile Anodized Obsidian panel with hairline specular top catchlight
 * and zero-re-render pointer-tracked border sheen via CSS custom properties.
 */
export default function AnodizedSurface({
  className = '',
  disableSheen = false,
  onPointerMove,
  children,
  ...rest
}: AnodizedSurfaceProps) {
  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (
        !disableSheen &&
        e.pointerType === 'mouse' &&
        document.documentElement.dataset.theme === 'dark' &&
        document.documentElement.dataset.perf !== 'low'
      ) {
        const rect = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
      }
      onPointerMove?.(e)
    },
    [disableSheen, onPointerMove],
  )

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`anodized-surface ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
