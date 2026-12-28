import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { CornerBrackets } from '@/components/chrome/CornerBrackets'
import { PROFILE } from '@/data/portfolio'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'
import { stageBus } from '@/lib/stage-bus'

/** Boot stages keyed by the percentage they start at (verbatim original sequence). */
const BOOT_STAGES: { at: number; label: string }[] = [
  { at: 0, label: 'INITIALISING RUNTIME' },
  { at: 16, label: 'FETCHING PROFILE DATA' },
  { at: 34, label: 'COMPILING SKILL MODULES' },
  { at: 54, label: 'LOADING PROJECT ASSETS' },
  { at: 74, label: 'RENDERING COMPONENTS' },
  { at: 94, label: 'ALL SYSTEMS OPERATIONAL' },
]

const TICKS = 40
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const

const curtainVariants: Variants = {
  visible: { y: 0 },
  exit: { y: '-100%', transition: { duration: 1.05, ease: CURTAIN_EASE, delay: 0.18 } },
}

const curtainVariantsBottom: Variants = {
  visible: { y: 0 },
  exit: { y: '100%', transition: { duration: 1.05, ease: CURTAIN_EASE, delay: 0.18 } },
}

const contentVariants: Variants = {
  visible: { opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.22, ease: 'easeOut' } },
}

const PreloaderOverlay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches

    if (prefersReduced) {
      progressRef.current = 100
      const rafId = window.requestAnimationFrame(() => setProgress(100))
      const id = window.setTimeout(() => onCompleteRef.current(), 380)
      return () => {
        window.cancelAnimationFrame(rafId)
        window.clearTimeout(id)
      }
    }

    let loaded = document.readyState === 'complete'
    const markLoaded = () => {
      loaded = true
    }
    window.addEventListener('load', markLoaded)

    const startedAt = performance.now()
    const RAMP_MS = 1450
    const HOLD_MS = 2500
    const MIN_SHOW_MS = 950
    const FINISH_MS = 420
    let readyAt = 0
    let rafId = 0
    let finishId = 0

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
    const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)

    const tick = () => {
      const elapsed = performance.now() - startedAt
      if (document.readyState === 'complete') loaded = true
      if (readyAt === 0 && (loaded || elapsed >= HOLD_MS)) {
        readyAt = Math.max(elapsed, MIN_SHOW_MS)
      }

      const rampEnd = Math.min(elapsed, readyAt || elapsed)
      const ramp = 92 * easeOutCubic(clamp01(rampEnd / RAMP_MS))
      const finish = readyAt === 0 ? 0 : easeOutCubic(clamp01((elapsed - readyAt) / FINISH_MS))
      const value = ramp + (100 - ramp) * finish

      const next = Math.min(100, Math.max(progressRef.current, value > 99.6 ? 100 : value))
      progressRef.current = next
      setProgress(next)

      if (next >= 100) {
        finishId = window.setTimeout(() => onCompleteRef.current(), 380)
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(finishId)
      window.removeEventListener('load', markLoaded)
    }
  }, [])

  const shown = Math.min(100, Math.max(0, Math.floor(progress)))
  const stage = [...BOOT_STAGES].reverse().find((item) => shown >= item.at) ?? BOOT_STAGES[0]

  return (
    <motion.div
      initial="visible"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-[160] overflow-hidden"
      aria-label="Loading"
      aria-live="polite"
      role="status"
    >
      {/* Dual Split Curtains: Top Half Up, Bottom Half Down */}
      <motion.div
        variants={curtainVariants}
        className="absolute inset-x-0 top-0 h-1/2 bg-[var(--bg-canvas)]"
      >
        <div className="bg-hud-dots pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
      </motion.div>
      <motion.div
        variants={curtainVariantsBottom}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--bg-canvas)]"
      >
        <div className="bg-hud-dots pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
      </motion.div>

      {/* Center Seam Line */}
      <motion.div
        variants={contentVariants}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2"
        style={{
          background:
            'linear-gradient(90deg, transparent, var(--accent-ink), transparent)',
          opacity: 0.6,
        }}
      />

      {/* Boot UI */}
      <motion.div variants={contentVariants} className="absolute inset-0 flex flex-col">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{ background: 'var(--hero-halo)' }}
        />

        <div className="pointer-events-none absolute inset-3 hidden sm:block">
          <CornerBrackets size={14} color="var(--border-strong)" />
        </div>

        {/* Top Row */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-5 font-mono text-[9.5px] tracking-[0.18em] uppercase sm:px-8 sm:pt-7 sm:text-[10px]">
          <span className="flex items-center gap-2.5">
            <span
              className="text-[17px] leading-none font-bold tracking-[-0.18em] text-[var(--accent-ink)]"
              aria-hidden="true"
            >
              //
            </span>
            <span className="font-hero text-[22px] leading-none tracking-[0.04em] text-[var(--ink-primary)] sm:text-[24px]">
              {PROFILE.lastName}
            </span>
          </span>
          <span className="text-[var(--ink-muted)]">BOOT SEQUENCE</span>
        </div>

        {/* Center Giant Counter + 40-Tick Track */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5">
          <div className="w-full max-w-[720px]">
            <div className="mb-3 flex items-end justify-between gap-4">
              <span className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-[var(--accent-ink)] uppercase sm:text-[10px]">
                {String(shown).padStart(3, '0')} %
              </span>
              <span className="text-right font-mono text-[9px] tracking-[0.14em] text-[var(--ink-muted)] uppercase sm:text-[9.5px]">
                {stage.label}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <p
                className="font-hero leading-[0.8] tracking-[0.01em] text-[var(--ink-primary)] tabular-nums"
                style={{ fontSize: 'clamp(5.5rem, 22vw, 15rem)' }}
              >
                {String(shown).padStart(3, '0')}
                <span
                  className="ml-1 align-top font-mono text-[var(--accent-ink)]"
                  style={{ fontSize: 'clamp(1rem, 3.2vw, 2rem)', lineHeight: 1.6 }}
                >
                  %
                </span>
              </p>
            </div>

            {/* Progress Track + 40 Telemetry Ticks */}
            <div className="mt-6">
              <div className="relative h-[6px] w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <div
                  className="h-full bg-[var(--accent-fill)] transition-[width] duration-150 ease-out"
                  style={{
                    width: `${progress}%`,
                    boxShadow: '0 0 18px var(--accent-glow)',
                  }}
                />
              </div>
              <div className="mt-1.5 flex justify-between" aria-hidden="true">
                {Array.from({ length: TICKS }).map((_, i) => (
                  <span
                    key={i}
                    className={
                      (i + 1) / TICKS <= progress / 100
                        ? 'h-2 w-px bg-[var(--accent-ink)]'
                        : 'h-2 w-px bg-[var(--border-subtle)]'
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Telemetry Row */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-5 py-4 font-mono text-[9px] tracking-[0.16em] text-[var(--ink-muted)] uppercase sm:px-8 sm:text-[9.5px]">
          <span>
            {PROFILE.displayName.toUpperCase()} <span className="mx-1.5 opacity-45">/</span>{' '}
            {PROFILE.location}
          </span>
          <span className="flex items-center gap-2 font-semibold text-[var(--ink-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-fill)] shadow-[0_0_8px_var(--accent-glow)]" />
            {shown >= 100 ? 'READY' : 'LOADING'}
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}

/**
 * Restored Original Dual-Curtain Boot Preloader synced cleanly to `stageBus`.
 */
export default function Preloader() {
  const [booting, setBooting] = useState(true)

  const handleComplete = () => {
    setBooting(false)
    stageBus.notifyPreloaderDone()
  }

  return (
    <AnimatePresence>
      {booting && <PreloaderOverlay key="original-boot-preloader" onComplete={handleComplete} />}
    </AnimatePresence>
  )
}
