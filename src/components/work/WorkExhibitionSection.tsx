import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Code2, Globe, Play, Sparkles, Terminal, Wifi } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import Magnet from '@/components/bits/Magnet'
import RevealHeading from '@/components/bits/RevealHeading'
import { NET_SWITCH_PROFILES, PROJECTS, type Project } from '@/data/portfolio'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

type FilterKind = 'all' | 'web' | 'cli'

const FILTER_TABS: readonly { id: FilterKind; label: string; count: string }[] = [
  { id: 'all', label: 'All Builds', count: '05' },
  { id: 'web', label: 'Web & AI', count: '03' },
  { id: 'cli', label: 'CLI & Ops', count: '02' },
]

const AI_PRESETS = [
  {
    id: 'fullstack',
    label: 'Full-Stack Next.js',
    score: 94,
    matched: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Gemini AI'],
    tip: 'Strong production alignment across Next.js App Router, Prisma ORM, and live Gemini API tooling.',
  },
  {
    id: 'ops',
    label: 'Platform Ops',
    score: 96,
    matched: ['JIRA Triage', 'Okta SSO', 'AWS Cloud', 'IronCircle', 'Linux / Bash'],
    tip: 'Verified enterprise helpdesk diagnostics paired with custom Python & Bash networking utilities.',
  },
] as const

/* Embedded hardware OLED stages remain smoked dark glass in both themes for authentic OP-1 Field contrast */
function AiResumeStage() {
  const [presetIdx, setPresetIdx] = useState(0)
  const active = AI_PRESETS[presetIdx]

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-[28px] border border-white/10 bg-[#0B0E0B] p-6 text-[#ECEEE8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 lg:min-h-[440px]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.14em] text-[#C8FF00] uppercase">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Gemini AI Match Workbench</span>
        </span>

        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-[#121612] p-1.5">
          {AI_PRESETS.map((preset, i) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPresetIdx(i)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[10.5px] font-bold transition-colors ${
                presetIdx === i
                  ? 'bg-[#C8FF00] text-[#070807]'
                  : 'text-[#8D968F] hover:text-[#ECEEE8]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24 }}
          className="my-auto py-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#8D968F] uppercase">
                Live ATS Alignment
              </p>
              <p className="mt-2 font-hero text-[clamp(4.2rem,7vw,6.2rem)] leading-[0.86] text-[#C8FF00] tabular-nums">
                {active.score}%
              </p>
            </div>
            <div className="h-3.5 w-full flex-1 overflow-hidden rounded-full bg-white/[0.08] sm:mb-3">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: active.score / 100 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="h-full origin-left rounded-full bg-[#C8FF00]"
              />
            </div>
          </div>

          <p className="mt-6 max-w-[48ch] font-sans text-[15.5px] leading-[1.65] text-[#CFD5D0]">
            {active.tip}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {active.matched.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-[#C8FF00]/30 bg-[#C8FF00]/[0.09] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#C8FF00]"
              >
                ✓ {skill}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between border-t border-white/[0.07] pt-4 font-mono text-[10px] tracking-[0.14em] text-[#8D968F] uppercase">
        <span>MODEL :: GEMINI-2.5</span>
        <span className="text-[#C8FF00]">READY · LIVE DEMO</span>
      </div>
    </div>
  )
}

function BrowserFrameStage({ project }: { project: Project }) {
  const cleanHost = project.live?.replace('https://', '').replace(/\/$/, '') ?? project.slug

  return (
    <div
      data-cursor="OPEN ↗"
      className="group/frame flex h-full min-h-[300px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0E0B] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:min-h-[440px]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121612] px-5 py-3">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
        </div>
        <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/[0.08] bg-[#080A08] px-3.5 py-1 font-mono text-[11px] text-[#A2ABA4]">
          <Globe className="h-3.5 w-3.5 shrink-0 text-[#C8FF00]" aria-hidden="true" />
          <span className="truncate">{cleanHost}</span>
        </div>
        <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#C8FF00]">
          LIVE
        </span>
      </div>

      {project.image && (
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block flex-1 overflow-hidden bg-[#0B0E0B]"
        >
          <img
            src={project.image}
            alt={`${project.title} live application interface`}
            data-parallax-img=""
            loading="lazy"
            decoding="async"
            className="h-full min-h-[260px] w-full scale-[1.06] object-cover object-top transition-transform duration-700 ease-out will-change-transform group-hover/frame:scale-[1.1] lg:min-h-[400px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A08]/45 via-transparent to-transparent"
          />
        </a>
      )}
    </div>
  )
}

function PhonSintTerminalStage({ project }: { project: Project }) {
  const lines = project.terminalScript ?? []
  const [visibleCount, setVisibleCount] = useState(lines.length)
  const [running, setRunning] = useState(false)

  const replay = () => {
    if (running) return
    setRunning(true)
    setVisibleCount(1)
  }

  useEffect(() => {
    if (!running) return
    if (visibleCount >= lines.length) {
      const doneTimer = window.setTimeout(() => setRunning(false), 180)
      return () => window.clearTimeout(doneTimer)
    }
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => prev + 1)
    }, 220)
    return () => window.clearTimeout(timer)
  }, [running, visibleCount, lines.length])

  return (
    <div
      data-cursor="RUN CLI"
      className="flex h-full min-h-[340px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0E0B] text-[#ECEEE8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:min-h-[440px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121612] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#C8FF00]" aria-hidden="true" />
          <span className="font-mono text-[11.5px] font-bold text-[#ECEEE8]">
            python3 :: phonsint.py
          </span>
        </div>

        <button
          type="button"
          onClick={replay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8FF00]/40 bg-[#C8FF00]/12 px-4 py-1.5 font-mono text-[10.5px] font-bold text-[#C8FF00] transition-colors hover:bg-[#C8FF00] hover:text-[#070807]"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          <span>{running ? 'Running...' : 'Replay Lookup'}</span>
        </button>
      </div>

      <div className="flex-1 space-y-2.5 p-6 font-mono text-[12.5px] leading-[1.7] sm:p-8 sm:text-[13.5px]">
        {lines.slice(0, visibleCount).map((line, i) => (
          <div
            key={`${project.slug}-${i}`}
            className={
              line.startsWith('$')
                ? 'font-bold text-[#ECEEE8]'
                : line.startsWith('[ok]')
                  ? 'font-semibold text-[#C8FF00]'
                  : 'text-[#8D968F]'
            }
          >
            {line}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#0E110E] px-6 py-3.5 font-mono text-[10px] tracking-[0.14em] text-[#8D968F] uppercase">
        <span>MODULES :: 4/4 VERIFIED</span>
        <span className="text-[#C8FF00]">EXIT 0 · 0.42s</span>
      </div>
    </div>
  )
}

function NetSwitchTerminalStage() {
  const [profileId, setProfileId] = useState<string>(NET_SWITCH_PROFILES[0].id)
  const activeProfile =
    NET_SWITCH_PROFILES.find((p) => p.id === profileId) ?? NET_SWITCH_PROFILES[0]

  return (
    <div
      data-cursor="RUN CLI"
      className="flex h-full min-h-[340px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0E0B] text-[#ECEEE8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:min-h-[440px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121612] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Wifi className="h-4 w-4 text-[#C8FF00]" aria-hidden="true" />
          <span className="font-mono text-[11.5px] font-bold text-[#ECEEE8]">
            bash :: net-switch
          </span>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-full border border-white/10 bg-[#080A08] p-1">
          {NET_SWITCH_PROFILES.map((profile) => {
            const selected = profile.id === activeProfile.id
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => setProfileId(profile.id)}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10.5px] font-bold transition-colors ${
                  selected
                    ? 'bg-[#C8FF00] text-[#070807]'
                    : 'text-[#8D968F] hover:text-[#ECEEE8]'
                }`}
              >
                {profile.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Live Interface Telemetry Strip */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-white/[0.07] bg-[#0E110E] px-5 py-4 font-mono sm:grid-cols-3 sm:px-6">
        <div className="min-w-0">
          <span className="block text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
            IFACE / IP
          </span>
          <span className="mt-1 block truncate text-[11.5px] font-semibold text-[#ECEEE8] sm:text-[12.5px]">
            {activeProfile.iface} · {activeProfile.ip}
          </span>
        </div>
        <div className="min-w-0">
          <span className="block text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
            DNS
          </span>
          <span className="mt-1 block truncate text-[11.5px] font-semibold text-[#ECEEE8] sm:text-[12.5px]">
            {activeProfile.dns}
          </span>
        </div>
        <div className="col-span-2 flex items-center justify-between border-t border-white/[0.06] pt-2.5 sm:col-span-1 sm:block sm:border-t-0 sm:pt-0 sm:text-right">
          <span className="block text-[9.5px] tracking-[0.14em] text-[#8D968F] uppercase">
            LATENCY
          </span>
          <span className="text-[12.5px] font-bold text-[#C8FF00] sm:mt-1 sm:block sm:text-[14px]">
            {activeProfile.latency}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeProfile.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="flex-1 space-y-2.5 p-6 font-mono text-[12.5px] leading-[1.7] sm:p-8 sm:text-[13.5px]"
        >
          {activeProfile.lines.map((line, i) => (
            <div
              key={`${activeProfile.id}-${i}`}
              className={
                line.startsWith('$')
                  ? 'font-bold text-[#ECEEE8]'
                  : line.startsWith('[ok]')
                    ? 'font-semibold text-[#C8FF00]'
                    : 'text-[#8D968F]'
              }
            >
              {line}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/**
 * Section 2 (`#work`) — Dual-Theme Monumental Sticky Stacking Work Deck:
 *  - 100% solid opaque Ceramic Paper (Light) / Anodized Graphite (Dark) cards
 *  - Real GSAP 3D stacking depth + theme-aware dimming scrim (zero bleed-through)
 */
export default function WorkExhibitionSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [filter, setFilter] = useState<FilterKind>('all')

  const visibleProjects = PROJECTS.filter((p) => (filter === 'all' ? true : p.kind === filter))

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-stack-card]')
        cards.forEach((card, idx) => {
          const next = cards[idx + 1]
          const inner = card.querySelector<HTMLElement>('[data-stack-inner]')
          const scrim = card.querySelector<HTMLElement>('[data-stack-scrim]')
          if (next && inner) {
            gsap.to(inner, {
              scale: 0.93,
              y: -20,
              ease: 'none',
              scrollTrigger: {
                trigger: next,
                start: 'top 92%',
                end: 'top 14%',
                scrub: 0.55,
              },
            })
          }
          if (next && scrim) {
            gsap.to(scrim, {
              opacity: 0.56,
              ease: 'none',
              scrollTrigger: {
                trigger: next,
                start: 'top 92%',
                end: 'top 14%',
                scrub: 0.55,
              },
            })
          }

          const img = card.querySelector<HTMLElement>('[data-parallax-img]')
          if (img) {
            gsap.fromTo(
              img,
              { yPercent: -5 },
              {
                yPercent: 5,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            )
          }
        })
      })

      mm.add('(max-width: 1023px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-stack-card]')
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { y: 28, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                once: true,
              },
            },
          )
        })
      })
    }, section)

    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      window.cancelAnimationFrame(raf)
      ctx.revert()
    }
  }, [filter])

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Monumental Editorial Opener */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              01 / Selected Builds
            </span>

            <RevealHeading
              id="work-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'SELECTED' }, { text: 'WORK.', accent: true }]}
            />
          </div>

          <div className="flex flex-col items-start gap-6 lg:items-end">
            <p className="max-w-[42ch] font-sans text-[16px] leading-[1.65] text-[var(--ink-muted)] lg:text-right sm:text-[17px]">
              Production Next.js web apps, Gemini AI workflows, and Linux/Python utilities built
              from zero to deployment.
            </p>

            {/* Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter projects"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-1)] p-1.5 sm:rounded-full"
            >
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-sans text-[13px] font-bold transition-colors ${
                      active
                        ? 'text-[var(--accent-on-fill)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="work-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full border border-black/15 bg-[var(--accent-fill)]"
                      />
                    )}
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[10.5px] ${
                        active ? 'text-[var(--accent-on-fill)]/80' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Monumental Sticky Stacking Exhibition Cards */}
        <div className="mt-14 space-y-8 lg:mt-16 lg:space-y-12">
          {visibleProjects.map((project, idx) => (
            <article
              key={project.slug}
              data-stack-card=""
              className="lg:sticky"
              style={{
                top: `${88 + idx * 18}px`,
                zIndex: 10 + idx,
              }}
            >
              <div data-stack-inner="" className="relative origin-top will-change-transform">
                <AnodizedSurface className="no-lift overflow-hidden rounded-[34px] sm:rounded-[44px]">
                  <div
                    data-stack-scrim=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-[var(--stack-scrim)] opacity-0"
                  />

                  <div className="grid grid-cols-1 items-stretch lg:min-h-[min(72vh,680px)] lg:grid-cols-12">
                    {/* Left Story Column */}
                    <div className="flex flex-col justify-between gap-8 p-6 sm:p-10 lg:col-span-5 lg:p-12">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <span className="font-hero text-[clamp(3.8rem,6.8vw,6.2rem)] leading-[0.82] text-[var(--ink-ghost)] tabular-nums select-none">
                            {project.index}
                          </span>
                          <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[var(--accent-ink)] uppercase">
                            {project.category}
                          </span>
                        </div>

                        <h3 className="mt-8 font-hero text-[clamp(2.4rem,4.4vw,4.1rem)] leading-[0.92] tracking-[0.015em] text-[var(--ink-primary)] uppercase">
                          {project.title}
                        </h3>

                        <p className="mt-5 max-w-[40ch] font-sans text-[15.5px] leading-[1.68] text-[var(--ink-muted)] sm:text-[17px]">
                          {project.description}
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="flex flex-wrap gap-2">
                          {project.tech.map((t) => (
                            <span
                              key={t}
                              className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--ink-secondary)]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {project.live && (
                            <Magnet strength={0.2} maxOffset={8}>
                              <a
                                href={project.live}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="OPEN ↗"
                                className="btn-lime-primary inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-mono text-[11.5px] font-bold tracking-[0.1em] uppercase no-underline"
                              >
                                <span>Launch Live App</span>
                                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                              </a>
                            </Magnet>
                          )}

                          {project.code && (
                            <a
                              href={project.code}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="CODE ↗"
                              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-5 py-3.5 font-mono text-[11.5px] font-semibold tracking-[0.1em] text-[var(--ink-primary)] uppercase no-underline transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                            >
                              <Code2 className="h-4 w-4" aria-hidden="true" />
                              <span>View Source</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Cinema Visual / Smoked OLED Interactive Stage */}
                    <div className="p-4 pt-0 sm:p-6 sm:pt-0 lg:col-span-7 lg:p-7">
                      {project.slug === 'ai-resume-analyzer' ? (
                        <AiResumeStage />
                      ) : project.slug === 'phonsint' ? (
                        <PhonSintTerminalStage project={project} />
                      ) : project.slug === 'net-switch' ? (
                        <NetSwitchTerminalStage />
                      ) : (
                        <BrowserFrameStage project={project} />
                      )}
                    </div>
                  </div>
                </AnodizedSurface>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
