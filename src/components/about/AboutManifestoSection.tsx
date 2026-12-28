import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Briefcase, Clock, MapPin } from 'lucide-react'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import { MANIFESTO_SEGMENTS, PROFILE } from '@/data/portfolio'
import { useKarachiClock } from '@/hooks/useKarachiClock'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

interface WordToken {
  word: string
  accent: boolean
  id: string
}

const MANIFESTO_WORDS: WordToken[] = MANIFESTO_SEGMENTS.flatMap((seg, segIdx) =>
  seg.text.split(' ').map((word, wIdx) => ({
    word,
    accent: Boolean(seg.accent),
    id: `${segIdx}-${wIdx}`,
  })),
)

const CORE_PILLARS = [
  {
    index: '01',
    title: 'FRONTEND CRAFT',
    body: 'Tactile React & Next.js UIs tuned for 60fps clarity across both flagship and low-end hardware.',
  },
  {
    index: '02',
    title: 'GRAPHIC DESIGNING',
    body: 'Brand identities, custom vector logos, posters, social campaigns, and sharp visual systems in Photoshop, Illustrator, Canva & Figma.',
  },
  {
    index: '03',
    title: 'BACKEND & AI',
    body: 'Relational PostgreSQL models, Prisma ORM, NextAuth sessions, and structured Google Gemini AI workflows.',
  },
  {
    index: '04',
    title: 'PLATFORM OPS',
    body: 'Real production discipline across JIRA triage, Okta SSO, AWS cloud labs, and Linux CLI diagnostics.',
  },
] as const

/**
 * Section 2 (`#about`) — Scrubbed Word-by-Word Manifesto + 4-Pillar Skills (including Graphic Designing)
 * + Personal Hardware ID Pass.
 */
export default function AboutManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const manifestoRef = useRef<HTMLParagraphElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const clock = useKarachiClock()

  useEffect(() => {
    const section = sectionRef.current
    const manifesto = manifestoRef.current
    if (!section || !manifesto || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]')
      gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: manifesto,
            start: 'top 90%',
            end: 'bottom 68%',
            scrub: 0.45,
          },
        },
      )

      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 36, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: cardRef.current,
              start: 'top 86%',
              once: true,
            },
          },
        )
      }
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <span
            id="about-heading"
            className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
            00 / Behind The Keyboard
          </span>
          <span className="hidden font-mono text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase sm:inline">
            CODE · GRAPHIC DESIGN · INFRASTRUCTURE
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left 8 Cols: Monumental Scrubbed Word-by-Word Manifesto + 4-Pillar Skills */}
          <div className="lg:col-span-8">
            <p
              ref={manifestoRef}
              className="font-display text-[clamp(1.7rem,3.4vw,3.15rem)] leading-[1.22] font-extrabold tracking-[-0.03em] text-[var(--ink-primary)]"
            >
              {MANIFESTO_WORDS.map((token) => (
                <span
                  key={token.id}
                  data-manifesto-word=""
                  className={`mr-[0.26em] inline-block will-change-[opacity] ${
                    token.accent ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {token.word}
                </span>
              ))}
            </p>

            {/* Balanced 2x2 Core Discipline Proof Grid (Includes Graphic Designing!) */}
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CORE_PILLARS.map((pillar) => (
                <AnodizedSurface
                  key={pillar.index}
                  className="rounded-[26px] p-5.5 sm:p-6"
                >
                  <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[var(--accent-ink)] uppercase">
                    {pillar.index} · {pillar.title}
                  </span>
                  <p className="mt-2.5 font-sans text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
                    {pillar.body}
                  </p>
                </AnodizedSurface>
              ))}
            </div>
          </div>

          {/* Right 4 Cols: Personal Hardware ID Pass */}
          <div ref={cardRef} className="lg:sticky lg:top-28 lg:col-span-4">
            <AnodizedSurface className="overflow-hidden rounded-[34px] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-black/15 bg-[var(--accent-fill)] font-display text-[15px] font-black text-[var(--accent-on-fill)]">
                    AB
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-extrabold text-[var(--ink-primary)]">
                      {PROFILE.displayName}
                    </p>
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[var(--ink-muted)] uppercase">
                      ID // PK-DEV-067
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[9.5px] font-bold text-[var(--accent-ink)] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-dot)]" />
                  LIVE
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-3.5">
                  <Briefcase
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ink)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                      CURRENT ROLE
                    </p>
                    <p className="mt-0.5 font-sans text-[13.5px] font-bold text-[var(--ink-primary)]">
                      {PROFILE.current.value}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-3.5">
                    <div className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                      <MapPin className="h-3 w-3 text-[var(--accent-ink)]" aria-hidden="true" />
                      <span>BASE</span>
                    </div>
                    <p className="mt-1 font-sans text-[13px] font-bold text-[var(--ink-primary)]">
                      {PROFILE.location}
                    </p>
                  </div>

                  <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-3.5">
                    <div className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                      <Clock className="h-3 w-3 text-[var(--accent-ink)]" aria-hidden="true" />
                      <span>LOCAL PKT</span>
                    </div>
                    <p className="mt-1 font-mono text-[13px] font-bold text-[var(--ink-primary)] tabular-nums">
                      {clock}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-5">
                <a
                  href={PROFILE.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="PDF ↗"
                  className="btn-lime-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase no-underline"
                >
                  <span>Resume PDF</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-2.5 font-mono text-[11px] font-semibold text-[var(--ink-primary)] uppercase no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                >
                  Say Hi
                </a>
              </div>
            </AnodizedSurface>
          </div>
        </div>
      </div>
    </section>
  )
}
