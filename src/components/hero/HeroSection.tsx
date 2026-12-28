import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from 'lucide-react'
import { motion, useMotionValue } from 'framer-motion'
import Magnet from '@/components/bits/Magnet'
import { HalftoneCenterpiece } from '@/components/HalftoneCenterpiece'
import { TelemetryHUD } from '@/components/hero/TelemetryHUD'
import { TimelineTrack } from '@/components/hero/TimelineTrack'
import { HERO_METRICS, PROFILE } from '@/data/portfolio'
import { useKarachiClock } from '@/hooks/useKarachiClock'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

/**
 * Iconic Full-Bleed Dual-Theme Hero Stage:
 *  - Big 3D Halftone Mechanical Keyboard in the background (live Dark Obsidian <-> Light Chalk shader)
 *  - Giant hollow BASEER watermark with scrubbed GSAP scroll-exit parallax
 *  - Left metrics, right live TelemetryHUD, tilted OLED BASEER // CLI, TimelineTrack & bottom split
 */
export default function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null)
  const heroRectRef = useRef<DOMRect | null>(null)
  const watermarkRef = useRef<HTMLDivElement>(null)
  const centerpieceWrapRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const clock = useKarachiClock()

  useEffect(() => {
    const hero = heroRef.current
    if (!hero || window.matchMedia(REDUCED_MOTION_QUERY).matches || window.innerWidth < 900) return

    const ctx = gsap.context(() => {
      if (watermarkRef.current) {
        gsap.to(watermarkRef.current, {
          yPercent: 18,
          scale: 1.09,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.85,
          },
        })
      }

      if (centerpieceWrapRef.current) {
        gsap.to(centerpieceWrapRef.current, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.85,
          },
        })
      }
    }, hero)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const syncRect = () => {
      heroRectRef.current = heroRef.current?.getBoundingClientRect() ?? null
    }
    syncRect()
    window.addEventListener('resize', syncRect, { passive: true })
    return () => window.removeEventListener('resize', syncRect)
  }, [])

  const handlePointerEnter = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    heroRectRef.current = e.currentTarget.getBoundingClientRect()
  }, [])

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType === 'touch') return
      const rect = heroRectRef.current ?? e.currentTarget.getBoundingClientRect()
      heroRectRef.current = rect
      if (!rect.width || !rect.height) return
      mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
      mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
    },
    [mouseX, mouseY],
  )

  const handlePointerLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
  }, [mouseX, mouseY])

  return (
    <div
      id="hero"
      ref={heroRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative z-10 flex min-h-[min(100svh,1080px)] w-full flex-col justify-between overflow-x-clip bg-[var(--bg-canvas)] pt-[74px] text-[var(--ink-primary)] transition-colors duration-300 sm:pt-[84px]"
    >
      {/* Background Dot Matrix & Dual-Theme Ambient Halo */}
      <div className="bg-hud-dots pointer-events-none absolute inset-0 opacity-85" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ background: 'var(--hero-halo)' }}
      />

      {/* A. Main Center Stage */}
      <section
        aria-label="Hero showcase"
        className="relative z-10 mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between px-4 pt-2 sm:px-7 lg:px-10"
      >
        {/* Top Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 mx-auto flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-b border-[var(--border-subtle)] pb-2.5 pt-1 font-mono text-[9.5px] tracking-[0.14em] uppercase sm:px-[10%] sm:text-[10.5px] lg:px-[16%]"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[var(--ink-secondary)]">
              SUBJECT:{' '}
              <span className="font-bold text-[var(--ink-primary)]">
                {PROFILE.displayName.toUpperCase()}
              </span>
              <span className="mx-1.5 opacity-45">/</span>
              <span className="font-bold text-[var(--accent-ink)]">60 FPS</span>
            </span>
            <span className="rounded-full bg-[var(--signal-coral-soft)] px-2.5 py-0.5 font-semibold text-[var(--signal-coral)]">
              Mode: full-stack
            </span>
          </div>
          <div className="text-[var(--ink-muted)]">
            PKT {clock} <span className="mx-1.5 opacity-45">/</span> {PROFILE.location}
          </div>
        </motion.div>

        {/* Center Stage Container */}
        <div className="relative flex w-full flex-1 flex-col items-center justify-center py-3 sm:py-1">
          {/* Giant Edge-to-Edge Watermark: BASEER */}
          <motion.div
            ref={watermarkRef}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden will-change-transform"
            aria-hidden="true"
          >
            <span
              className="watermark-text whitespace-nowrap text-center"
              style={{
                fontSize: 'clamp(6.8rem, 27vw, 29rem)',
                letterSpacing: '0.025em',
              }}
            >
              {PROFILE.lastName}
            </span>
          </motion.div>

          {/* Left Floating Metrics Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-6 left-0 z-20 hidden flex-col gap-5 md:flex lg:top-8 lg:gap-6"
          >
            {HERO_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                className="relative rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-1-glass)] px-4 py-2.5 shadow-[var(--card-shadow)] backdrop-blur-md"
              >
                <p className="font-hero text-[34px] leading-none tracking-[0.02em] text-[var(--ink-primary)] lg:text-[40px]">
                  {metric.value}
                </p>
                <p className="mt-1 font-mono text-[8.5px] tracking-[0.15em] text-[var(--ink-muted)] uppercase lg:text-[9px]">
                  {metric.label}
                </p>
                <span
                  aria-hidden="true"
                  className={`mt-2 block h-[2px] rounded-full bg-[var(--accent-ink)]/55 ${
                    idx === 2 ? 'w-24' : 'w-16'
                  }`}
                />
              </div>
            ))}
          </motion.div>

          {/* Right Floating Live Telemetry HUD */}
          <div className="absolute top-5 right-0 z-30 hidden lg:block">
            <TelemetryHUD />
          </div>

          {/* Centerpiece: Big 3D Halftone Mechanical Keyboard + Tilted OLED CLI */}
          <div
            ref={centerpieceWrapRef}
            className="relative z-10 w-full max-w-[1100px] 2xl:max-w-[1200px] will-change-transform"
          >
            <HalftoneCenterpiece mouseX={mouseX} mouseY={mouseY} />
          </div>

          {/* Mobile / Tablet Stacked Metrics & Telemetry HUD */}
          <div className="relative z-20 mt-4 flex w-full flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between lg:hidden">
            <div className="grid grid-cols-3 gap-3 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-1-glass)] p-3.5 shadow-[var(--card-shadow)] backdrop-blur-sm md:hidden">
              {HERO_METRICS.map((metric) => (
                <div key={metric.label}>
                  <p className="font-hero text-[26px] leading-none text-[var(--ink-primary)] sm:text-[30px]">
                    {metric.value}
                  </p>
                  <p className="mt-1 font-mono text-[8px] leading-tight tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-center sm:justify-end">
              <TelemetryHUD />
            </div>
          </div>
        </div>
      </section>

      {/* B. Horizontal Halftone Timeline Track */}
      <div className="relative z-20 mt-3 w-full sm:mt-1">
        <TimelineTrack />
      </div>

      {/* C. Bottom 2-Column Editorial Split */}
      <section className="relative z-20 mx-auto w-full max-w-[1520px] px-4 pt-6 pb-10 sm:px-7 sm:pt-7 sm:pb-12 lg:px-10 lg:pb-14">
        <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12 md:gap-6">
          {/* Left Column: Role Pill Badge + Massive 2-Line Stacked Headline */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-6 md:pl-[4%] lg:col-span-7 lg:pl-[10%]"
          >
            <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1-glass)] px-4 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-fill)] ring-1 ring-black/20" />
              <span className="font-mono text-[9.5px] font-semibold tracking-[0.16em] text-[var(--ink-secondary)] uppercase sm:text-[10px]">
                {PROFILE.roleShort}
              </span>
            </div>

            <h1
              className="font-hero leading-[0.88] tracking-[0.015em] uppercase"
              style={{ fontSize: 'clamp(2.85rem, 6.2vw, 5.4rem)' }}
            >
              <span className="block text-[var(--ink-primary)]">BUILDING DIGITAL</span>
              <span className="block text-[var(--accent-ink)]">EXPERIENCES.</span>
            </h1>
          </motion.div>

          {/* Right Column: Bio + Rounded Magnetic Pill CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-start gap-6 md:col-span-6 md:pr-[2%] lg:col-span-5 lg:pr-[8%]"
          >
            <p className="max-w-[410px] font-sans text-[14.5px] leading-[1.64] text-[var(--ink-muted)] sm:text-[15.5px]">
              {PROFILE.bio}
            </p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-3.5">
              <Magnet strength={0.22} maxOffset={9}>
                <a
                  href="#work"
                  className="btn-lime-primary group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-mono text-[11px] font-bold tracking-[0.14em] uppercase no-underline sm:w-auto"
                >
                  <span>VIEW WORK</span>
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>
              </Magnet>

              <Magnet strength={0.18} maxOffset={7}>
                <button
                  type="button"
                  data-lead="Full-Stack Build"
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-primary)] uppercase transition-all duration-200 hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] sm:w-auto"
                >
                  GET IN TOUCH
                </button>
              </Magnet>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
