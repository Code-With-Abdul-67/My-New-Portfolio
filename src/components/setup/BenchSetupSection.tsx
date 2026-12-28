import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import RevealHeading from '@/components/bits/RevealHeading'
import { BENCH_SETUP } from '@/data/portfolio'
import { useKarachiClock } from '@/hooks/useKarachiClock'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

/**
 * Section (`#setup`) — The Bench & Rig (Dieter Rams / Braun Industrial Spec Sheet):
 *  - Showcases Custom PC Building ethos, Dev Workbench, Quickstart Ops Desk & Live Focus
 *  - Hairline architectural rules draw across cleanly (`scaleX: 0 -> 1`) on scroll entry
 */
export default function BenchSetupSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const clock = useKarachiClock()

  useEffect(() => {
    const el = sectionRef.current
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-setup-card]')
      gsap.fromTo(
        cards,
        { y: 36, opacity: 0.14 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el.querySelector('[data-setup-grid]'),
            start: 'top 84%',
            once: true,
          },
        },
      )

      const rules = gsap.utils.toArray<HTMLElement>('[data-spec-rule]')
      gsap.fromTo(
        rules,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.85,
          stagger: 0.04,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el.querySelector('[data-setup-grid]'),
            start: 'top 82%',
            once: true,
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="setup"
      ref={sectionRef}
      aria-labelledby="setup-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              07 / The Bench &amp; Rig
            </span>

            <RevealHeading
              id="setup-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'HARDWARE' }, { text: '& DAILY DESK.', accent: true }]}
            />
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-dot)] ring-1 ring-black/20" />
              SPEC SHEET · PKT {clock}
            </span>
            <p className="max-w-[42ch] font-sans text-[15.5px] leading-[1.65] text-[var(--ink-muted)] lg:text-right">
              Custom workstation craftsmanship, daily engineering software, and enterprise support
              tools on my bench.
            </p>
          </div>
        </div>

        {/* 2x2 Industrial Spec Grid */}
        <div data-setup-grid="" className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {BENCH_SETUP.map((group) => (
            <div key={group.code} data-setup-card="">
              <AnodizedSurface className="flex h-full flex-col justify-between rounded-[34px] p-6 sm:rounded-[40px] sm:p-9">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="font-hero text-[2.8rem] leading-[0.82] text-[var(--ink-ghost)] tabular-nums select-none">
                        {group.index}
                      </span>
                      <div>
                        <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
                          UNIT // {group.code}
                        </span>
                        <h3 className="mt-1 font-hero text-[1.65rem] leading-[0.96] tracking-[0.015em] text-[var(--ink-primary)] uppercase sm:text-[2rem]">
                          {group.title}
                        </h3>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                      {group.badge}
                    </span>
                  </div>

                  {/* Drafting Spec Rows with Animated Draw-In Rules */}
                  <dl className="mt-7 space-y-0">
                    {group.items.map((row) => (
                      <div key={row.label} className="relative py-3.5">
                        <span
                          data-spec-rule=""
                          aria-hidden="true"
                          className="absolute top-0 right-0 left-0 block h-px origin-left bg-[var(--border-subtle)] will-change-transform"
                        />
                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                          <dt className="shrink-0 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                            {row.label}
                          </dt>
                          <dd className="m-0 font-sans text-[14.5px] font-medium text-[var(--ink-primary)] sm:text-right">
                            {row.value}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                </div>
              </AnodizedSurface>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
