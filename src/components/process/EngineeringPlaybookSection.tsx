import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CheckCircle2 } from 'lucide-react'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import RevealHeading from '@/components/bits/RevealHeading'
import { PLAYBOOK_STAGES } from '@/data/portfolio'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

const DIAL_CIRCUMFERENCE = 2 * Math.PI * 82 // r = 82

/**
 * Section (`#process`) — Engineering Playbook with Scroll-Scrubbed Hardware Rotary Encoder:
 *  - Left sticky column houses a machined SVG Rotary Dial whose arc & indicator needle
 *    sweep smoothly (`0° -> 270°`) driven by scroll progress across the 4 delivery stages
 *  - Right column displays spacious schematic stage cards with crisp deliverables
 */
export default function EngineeringPlaybookSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardsWrapRef = useRef<HTMLDivElement>(null)
  const arcRef = useRef<SVGCircleElement>(null)
  const needleRef = useRef<HTMLDivElement>(null)
  const stageRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [activeIdx, setActiveIdx] = useState(0)

  const activeStage = PLAYBOOK_STAGES[activeIdx] ?? PLAYBOOK_STAGES[0]

  useEffect(() => {
    const section = sectionRef.current
    const wrap = cardsWrapRef.current
    if (!section || !wrap || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      if (arcRef.current && window.innerWidth >= 1024) {
        gsap.fromTo(
          arcRef.current,
          { strokeDashoffset: DIAL_CIRCUMFERENCE * 0.78 },
          {
            strokeDashoffset: DIAL_CIRCUMFERENCE * 0.25,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 65%',
              end: 'bottom 65%',
              scrub: 0.5,
              onUpdate: (self) => {
                const idx = Math.min(
                  PLAYBOOK_STAGES.length - 1,
                  Math.floor(self.progress * PLAYBOOK_STAGES.length),
                )
                setActiveIdx(idx)
              },
            },
          },
        )
      }

      if (needleRef.current && window.innerWidth >= 1024) {
        gsap.fromTo(
          needleRef.current,
          { rotate: -135 },
          {
            rotate: 135,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 65%',
              end: 'bottom 65%',
              scrub: 0.5,
            },
          },
        )
      }

      const cards = gsap.utils.toArray<HTMLElement>('[data-playbook-card]')
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 36, opacity: 0.16 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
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

  const jumpToStage = (idx: number, code: string) => {
    setActiveIdx(idx)
    const node = stageRefs.current[code]
    if (!node) return
    const lenis = (
      window as unknown as {
        lenis?: { scrollTo(target: HTMLElement | number, opts?: { offset?: number }): void }
      }
    ).lenis
    if (lenis) {
      lenis.scrollTo(node, { offset: -110 })
    } else {
      const top = node.getBoundingClientRect().top + window.scrollY - 110
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              03 / Engineering Playbook
            </span>

            <RevealHeading
              id="process-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'HOW I' }, { text: 'SHIP.', accent: true }]}
            />
          </div>

          <p className="max-w-[44ch] font-sans text-[16px] leading-[1.65] text-[var(--ink-muted)] lg:text-right sm:text-[17px]">
            A disciplined four-stage loop — from database schema and dual-theme UI tokens to
            production verification.
          </p>
        </div>

        {/* Sticky Rotary Encoder Dial + 4 Schematic Stages */}
        <div className="mt-14 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Hardware Rotary Dial (Desktop) */}
          <aside className="hidden lg:sticky lg:top-28 lg:col-span-4 lg:block">
            <AnodizedSurface className="rounded-[34px] p-7">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 font-mono text-[10px] font-bold tracking-[0.16em] text-[var(--ink-muted)] uppercase">
                <span>BUILD DIAL</span>
                <span className="text-[var(--accent-ink)]">
                  STAGE {activeStage.index} / 04
                </span>
              </div>

              {/* Physical SVG Rotary Knob */}
              <div className="relative mx-auto my-7 flex h-[210px] w-[210px] items-center justify-center">
                <svg
                  viewBox="0 0 200 200"
                  className="h-full w-full -rotate-[225deg]"
                  aria-hidden="true"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r="82"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeDasharray={`${DIAL_CIRCUMFERENCE * 0.75} ${DIAL_CIRCUMFERENCE}`}
                    strokeLinecap="round"
                    className="text-[var(--border-subtle)]"
                  />
                  <circle
                    ref={arcRef}
                    cx="100"
                    cy="100"
                    r="82"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeDasharray={DIAL_CIRCUMFERENCE}
                    strokeDashoffset={DIAL_CIRCUMFERENCE * 0.78}
                    strokeLinecap="round"
                    className="text-[var(--accent-ink)]"
                  />
                </svg>

                {/* Inner Tactile Machined Dial Cap */}
                <div className="absolute flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] shadow-[var(--card-shadow)]">
                  <div
                    ref={needleRef}
                    className="pointer-events-none absolute inset-0 flex justify-center pt-2.5 will-change-transform"
                    style={{ transform: 'rotate(-135deg)' }}
                  >
                    <span className="h-4 w-1.5 rounded-full bg-[var(--accent-fill)] ring-1 ring-black/25" />
                  </div>
                  <span className="font-hero text-[2.4rem] leading-none text-[var(--ink-primary)] tabular-nums">
                    {activeStage.index}
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
                    {activeStage.code}
                  </span>
                </div>
              </div>

              {/* Clickable Stage Selector Pills */}
              <div className="grid grid-cols-2 gap-2">
                {PLAYBOOK_STAGES.map((stage, idx) => {
                  const selected = idx === activeIdx
                  return (
                    <button
                      key={stage.code}
                      type="button"
                      onClick={() => jumpToStage(idx, stage.code)}
                      className={`cursor-pointer rounded-[14px] border px-3 py-2 text-left font-mono text-[10.5px] font-bold transition-colors ${
                        selected
                          ? 'border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-well)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {stage.index} · {stage.code}
                    </button>
                  )
                })}
              </div>
            </AnodizedSurface>
          </aside>

          {/* Right 4 Schematic Stage Cards */}
          <div ref={cardsWrapRef} className="space-y-6 lg:col-span-8">
            {PLAYBOOK_STAGES.map((stage, idx) => {
              const isCurrent = idx === activeIdx
              return (
                <div
                  key={stage.code}
                  ref={(el) => {
                    stageRefs.current[stage.code] = el
                  }}
                  data-playbook-card=""
                  onMouseEnter={() => setActiveIdx(idx)}
                >
                  <AnodizedSurface
                    className={`rounded-[34px] p-6 sm:rounded-[38px] sm:p-9 lg:p-10 ${
                      isCurrent ? 'border-[var(--accent-border)]' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <span className="font-hero text-[clamp(3rem,5vw,4.4rem)] leading-[0.82] text-[var(--ink-ghost)] tabular-nums select-none">
                          {stage.index}
                        </span>
                        <div>
                          <span className="inline-block rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--accent-ink)] uppercase">
                            PHASE {stage.index} · {stage.code}
                          </span>
                          <h3 className="mt-2 font-hero text-[clamp(1.8rem,3vw,2.6rem)] leading-[0.94] tracking-[0.015em] text-[var(--ink-primary)] uppercase">
                            {stage.title}
                          </h3>
                        </div>
                      </div>

                      <div className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-2 text-right font-mono">
                        <span className="block text-[8.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                          {stage.metricLabel}
                        </span>
                        <span className="mt-0.5 block text-[10.5px] font-bold text-[var(--accent-ink)]">
                          {stage.metricValue}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 max-w-[58ch] font-sans text-[15.5px] leading-[1.68] text-[var(--ink-muted)] sm:text-[16.5px]">
                      {stage.description}
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
                      {stage.outputs.map((out) => (
                        <div
                          key={out}
                          className="flex items-center gap-2 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-2.5"
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[11px] font-semibold text-[var(--ink-primary)]">
                            {out}
                          </span>
                        </div>
                      ))}
                    </div>
                  </AnodizedSurface>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
