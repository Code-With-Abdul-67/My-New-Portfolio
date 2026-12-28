import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#@$%&*+='

function randomGlyph(pool: string): string {
  const src = pool || GLYPHS
  return src[Math.floor(Math.random() * src.length)]
}

export interface ScrambleTextProps {
  text: string
  className?: string
  style?: React.CSSProperties
  delay?: number
  step?: number
  ariaHidden?: boolean
  interactive?: boolean
}

/**
 * Verbatim restored `ScrambleText` glyph-decoding effect for the giant `ABDUL BASEER` footer:
 *  - Measures each character's exact advance width via Canvas so slots never jitter
 *  - Decodes left-to-right when scrolled into view AND optionally replays cleanly on hover/click
 */
export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  className = '',
  style,
  delay = 80,
  step = 62,
  ariaHidden = false,
  interactive = false,
}) => {
  const chars = useMemo(() => Array.from(text), [text])
  const rootRef = useRef<HTMLSpanElement>(null)
  const slots = useRef<(HTMLSpanElement | null)[]>([])
  const poolsRef = useRef<string[]>([])

  const [widths, setWidths] = useState<number[]>([])
  const [display, setDisplay] = useState<string[]>(() => chars.map((ch) => ch))
  const [runId, setRunId] = useState(0)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const el = slots.current[0]
      const ctx = document.createElement('canvas').getContext('2d')
      if (!el || !ctx) return

      const cs = getComputedStyle(el)
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`

      const spacing = parseFloat(cs.letterSpacing) || 0
      const advances = chars.map((ch) => ctx.measureText(ch).width + spacing)
      const glyphs = Array.from(GLYPHS)
      const glyphAdvances = glyphs.map((glyph) => ctx.measureText(glyph).width)

      poolsRef.current = advances.map((advance) => {
        const fitted = glyphs.filter((_, gi) => glyphAdvances[gi] <= advance * 1.04)
        return fitted.length > 0 ? fitted.join('') : GLYPHS
      })
      setWidths(advances)
    }

    measure()
    document.fonts?.ready.then(measure).catch(() => undefined)

    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [chars])

  // Trigger initial decode when scrolled into view
  useEffect(() => {
    const el = rootRef.current
    if (!el || runId > 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRunId(1)
          observer.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [runId])

  // Decode left-to-right whenever `runId` increments
  useEffect(() => {
    if (runId === 0) return

    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      const id = window.requestAnimationFrame(() => setDisplay(chars))
      return () => window.cancelAnimationFrame(id)
    }

    const startedAt = performance.now()
    const lockAt = chars.map((ch, i) =>
      ch === ' ' ? 0 : delay + i * step + Math.random() * step * 1.25,
    )
    const endsAt = Math.max(...lockAt) + 220

    let frame = 0
    let lastPaint = 0

    const tick = (now: number) => {
      const elapsed = now - startedAt
      if (elapsed - lastPaint >= 52) {
        lastPaint = elapsed
        setDisplay(
          chars.map((ch, i) =>
            ch === ' ' || elapsed >= lockAt[i] ? ch : randomGlyph(poolsRef.current[i]),
          ),
        )
      }
      if (elapsed < endsAt) frame = window.requestAnimationFrame(tick)
      else setDisplay(chars)
    }

    frame = window.requestAnimationFrame(tick)
    const fallback = window.setTimeout(() => setDisplay(chars), endsAt + 700)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
    }
  }, [runId, chars, delay, step])

  const triggerReplay = useCallback(() => {
    if (!interactive) return
    setRunId((n) => n + 1)
  }, [interactive])

  return (
    <span
      ref={rootRef}
      onClick={triggerReplay}
      onMouseLeave={() => setHoveredIdx(null)}
      className={className}
      style={style}
      aria-hidden={ariaHidden || undefined}
    >
      {chars.map((ch, i) => {
        const isLit = interactive && hoveredIdx !== null && Math.abs(hoveredIdx - i) <= 1 && ch !== ' '
        return (
          <span
            key={`${ch}-${i}`}
            ref={(el) => {
              slots.current[i] = el
            }}
            onMouseEnter={() => {
              if (interactive && ch !== ' ') setHoveredIdx(i)
            }}
            className={interactive ? 'transition-all duration-200' : undefined}
            style={{
              display: 'inline-block',
              width: widths[i] ? `${widths[i]}px` : undefined,
              textAlign: 'center',
              whiteSpace: 'pre',
              color: isLit ? 'var(--accent-ink)' : undefined,
              WebkitTextStrokeColor: isLit ? 'var(--accent-ink)' : undefined,
              transform: isLit ? 'translateY(-6px)' : undefined,
            }}
          >
            {display[i] ?? ch}
          </span>
        )
      })}
    </span>
  )
}
