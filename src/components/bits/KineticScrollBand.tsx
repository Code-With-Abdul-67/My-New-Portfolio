import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

const ITEMS = [
  'FULL-STACK ENGINEERING',
  'NEXT.JS & POSTGRESQL',
  'GEMINI AI PIPELINES',
  'PLATFORM OPERATIONS',
  'PYTHON & LINUX CLI',
  'KARACHI · PKT',
] as const

/**
 * Dual-theme scroll-scrubbed kinetic architectural ribbon bridging Hero -> Selected Work.
 */
export default function KineticScrollBand() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!wrap || !track || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        track,
        { xPercent: -4 },
        {
          xPercent: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        },
      )
    }, wrap)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative z-20 overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-band)] py-5 transition-colors duration-300 sm:py-7"
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-8 will-change-transform sm:gap-12"
      >
        {[0, 1, 2, 3, 4].map((repeat) =>
          ITEMS.map((label, idx) => (
            <div key={`${repeat}-${idx}`} className="flex items-center gap-8 sm:gap-12">
              <span className="font-hero text-[clamp(2rem,4.6vw,4rem)] leading-none tracking-[0.03em] whitespace-nowrap text-[var(--ink-primary)]/90 uppercase">
                {label}
              </span>
              <span className="h-3 w-3 shrink-0 rounded-full border border-black/15 bg-[var(--accent-fill)] shadow-[0_0_10px_var(--accent-glow)]" />
            </div>
          )),
        )}
      </div>
    </div>
  )
}
