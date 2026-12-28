import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useKarachiClock } from '@/hooks/useKarachiClock'
import { PROJECTS, STACK } from '@/data/portfolio'
import { useTheme } from '@/lib/theme'

const SPARKLINE_POINTS = [
  [0, 17],
  [12, 16],
  [22, 18],
  [34, 15],
  [44, 16.5],
  [54, 14],
  [64, 17],
  [76, 13.5],
  [86, 15],
  [98, 12],
  [110, 13],
  [122, 10],
  [134, 12.5],
  [146, 9],
  [158, 10.5],
  [170, 8],
  [182, 9.5],
  [194, 7],
  [200, 6.5],
] as const

const SPARKLINE_PATH = SPARKLINE_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(
  ' ',
)
const SPARKLINE_AREA = `${SPARKLINE_PATH} L200,26 L0,26 Z`
const TOOL_COUNT = STACK.reduce((total, group) => total + group.items.length, 0)

/**
 * Dual-Theme Live Telemetry HUD:
 *  - Ceramic studio module in Chalk Light, smoked obsidian module in Dark
 *  - Pauses FPS rAF loop automatically when scrolled below the Hero
 */
export const TelemetryHUD: React.FC = () => {
  const asideRef = useRef<HTMLElement>(null)
  const clock = useKarachiClock()
  const [fps, setFps] = useState(60)
  const theme = useTheme()
  const coral = theme === 'light' ? '#B82710' : '#FF4D36'

  useEffect(() => {
    const el = asideRef.current
    if (!el) return
    if (document.documentElement.dataset.perf === 'low') return

    let frames = 0
    let windowStart = performance.now()
    let rafId = 0
    let inView = true

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const tick = (now: number) => {
      rafId = 0
      if (!inView || document.hidden) return
      frames += 1
      const elapsed = now - windowStart
      if (elapsed >= 1000) {
        setFps(Math.min(144, Math.round((frames * 1000) / elapsed)))
        frames = 0
        windowStart = now
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const start = () => {
      if (!rafId && inView && !document.hidden) {
        frames = 0
        windowStart = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting)
        if (inView) start()
        else stop()
      },
      { rootMargin: '80px 0px' },
    )
    io.observe(el)

    const onVis = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVis)
    start()

    return () => {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return (
    <motion.aside
      ref={asideRef}
      initial={{ opacity: 0, x: 20, y: -6 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Live system telemetry"
      className="hud-scanlines relative w-full max-w-[260px] rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface-1-glass)] p-4 shadow-[var(--card-shadow)] backdrop-blur-md sm:w-[234px] lg:w-[224px] xl:w-[240px]"
    >
      <div className="mb-3 flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <span className="animate-alert-pulse h-2 w-2 shrink-0 rounded-full bg-[var(--signal-coral)]" />
        <span className="font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[var(--ink-primary)] uppercase">
          LIVE <span className="text-[var(--ink-muted)]">/</span> AVAILABILITY
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
        <div>
          <p className="font-mono text-[8.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            PROJECTS
          </p>
          <p className="mt-0.5 font-hero text-[26px] leading-none tracking-[0.02em] text-[var(--ink-primary)] tabular-nums">
            {String(PROJECTS.length).padStart(2, '0')}
          </p>
        </div>

        <div>
          <p className="font-mono text-[8.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            FPS
          </p>
          <p className="mt-0.5 font-hero text-[26px] leading-none tracking-[0.02em] text-[var(--signal-coral)] tabular-nums">
            {fps}
          </p>
        </div>

        <div>
          <p className="font-mono text-[8.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            TOOLS
          </p>
          <p className="mt-0.5 font-hero text-[24px] leading-none tracking-[0.02em] text-[var(--ink-primary)] tabular-nums">
            {TOOL_COUNT}
            <span className="ml-0.5 font-mono text-[13px] font-medium text-[var(--ink-muted)]">
              +
            </span>
          </p>
        </div>

        <div>
          <p className="font-mono text-[8.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            LOCAL PKT
          </p>
          <p className="mt-0.5 font-hero text-[24px] leading-none tracking-[0.02em] text-[var(--ink-primary)] tabular-nums">
            {clock}
          </p>
        </div>
      </div>

      <div className="relative mt-3 h-7 w-full overflow-hidden border-t border-[var(--border-subtle)] pt-1">
        <svg
          viewBox="0 0 200 26"
          className="h-full w-full overflow-visible"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={coral} stopOpacity="0.28" />
              <stop offset="100%" stopColor={coral} stopOpacity="0" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1="15"
            x2="200"
            y2="15"
            stroke="currentColor"
            className="text-[var(--border-subtle)]"
            strokeDasharray="2 3"
          />
          <path d={SPARKLINE_AREA} fill="url(#sparkFill)" />
          <motion.path
            d={SPARKLINE_PATH}
            fill="none"
            stroke={coral}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.25, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <circle cx="200" cy="6.5" r="2.4" fill={coral} />
        </svg>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
        <span className="font-mono text-[8.5px] font-medium tracking-[0.14em] text-[var(--ink-muted)] uppercase">
          STATUS: <span className="font-bold text-[var(--ink-primary)]">ONLINE</span>
        </span>
        <div className="flex items-center gap-[3px]" aria-label="Signal strength 4 of 5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className={
                idx < 4
                  ? 'h-[5px] w-[10px] rounded-full bg-[var(--accent-ink)]'
                  : 'h-[5px] w-[10px] rounded-full bg-[var(--border-strong)]'
              }
            />
          ))}
        </div>
      </div>
    </motion.aside>
  )
}
