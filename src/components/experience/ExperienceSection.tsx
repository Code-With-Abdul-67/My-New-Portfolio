import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import RevealHeading from '@/components/bits/RevealHeading'
import { EXPERIENCE_ITEMS, PROFILE } from '@/data/portfolio'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

/**
 * Section 4 (`#experience`) — Dual-Theme Live Scroll-Drawn Spine & Open Editorial Chapters.
 */
export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    const beam = beamRef.current
    if (!section || !track || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      if (beam) {
        gsap.fromTo(
          beam,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: track,
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: 0.6,
            },
          },
        )
      }

      const cards = gsap.utils.toArray<HTMLElement>('[data-exp-card]')
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 42, scale: 0.97, opacity: 0.12 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          },
        )
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Monumental Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              06 / Journey
            </span>

            <RevealHeading
              id="experience-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'CAREER' }, { text: 'JOURNEY.', accent: true }]}
            />
          </div>

          <a
            href={PROFILE.resume}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="PDF ↗"
            className="inline-flex items-center gap-2.5 self-start rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-6 py-3.5 font-mono text-[11.5px] font-bold tracking-[0.1em] text-[var(--ink-primary)] uppercase no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] lg:self-end"
          >
            <span>Download Full Resume</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Live Scroll-Drawn Vertical Spine + Spacious Chapter Cards */}
        <div ref={trackRef} className="relative mt-14 md:pl-14 lg:mt-16 lg:pl-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-4 hidden w-[2px] overflow-hidden rounded-full bg-[var(--border-subtle)] md:block lg:left-6"
          >
            <div
              ref={beamRef}
              className="h-full w-full origin-top bg-[var(--accent-ink)] will-change-transform"
            />
          </div>

          <div className="space-y-8 lg:space-y-10">
            {EXPERIENCE_ITEMS.map((item) => (
              <div key={item.number} data-exp-card="" className="relative">
                {/* Timeline Milestone Node */}
                <span
                  aria-hidden="true"
                  className={`absolute top-12 -left-[47px] hidden h-4 w-4 rounded-full border-2 md:block lg:-left-[63px] ${
                    item.active
                      ? 'border-[var(--accent-ink)] bg-[var(--accent-fill)] shadow-[0_0_16px_var(--accent-glow)]'
                      : 'border-[var(--accent-ink)] bg-[var(--bg-canvas)]'
                  }`}
                />

                <AnodizedSurface className="rounded-[34px] p-6 sm:rounded-[40px] sm:p-10 lg:p-12">
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                    {/* Left Chapter Identity */}
                    <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-3.5">
                          <span className="font-hero text-[clamp(3.2rem,5.4vw,4.8rem)] leading-[0.82] text-[var(--ink-ghost)] tabular-nums select-none">
                            {item.number}
                          </span>
                          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[var(--ink-primary)] uppercase">
                            {item.active && (
                              <span className="h-2 w-2 rounded-full bg-[var(--status-dot)] ring-1 ring-black/20" />
                            )}
                            {item.period}
                          </span>
                        </div>

                        <h3 className="mt-6 font-hero text-[clamp(2rem,3.6vw,3.1rem)] leading-[0.94] tracking-[0.015em] text-[var(--ink-primary)] uppercase">
                          {item.role}
                        </h3>

                        <p className="mt-2 font-mono text-[12px] font-bold tracking-[0.08em] text-[var(--accent-ink)] uppercase">
                          {item.org}
                          {item.mode ? ` · ${item.mode}` : ''}
                        </p>
                      </div>

                      <p className="font-sans text-[15.5px] leading-[1.68] text-[var(--ink-muted)] sm:text-[16.5px]">
                        {item.summary}
                      </p>
                    </div>

                    {/* Right Achievements & Outcome */}
                    <div className="flex flex-col justify-between gap-6 lg:col-span-7">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {item.bullets.map((bullet) => (
                          <div
                            key={bullet}
                            className="flex items-start gap-3 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-4.5 py-4"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ink)]"
                              aria-hidden="true"
                            />
                            <span className="font-sans text-[14.5px] leading-snug text-[var(--ink-primary)]">
                              {bullet}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-[22px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-5 py-4.5">
                        <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[var(--accent-ink)] uppercase">
                          KEY OUTCOME ·{' '}
                        </span>
                        <span className="font-sans text-[15px] leading-relaxed text-[var(--ink-primary)]">
                          {item.outcome}
                        </span>
                      </div>
                    </div>
                  </div>
                </AnodizedSurface>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
