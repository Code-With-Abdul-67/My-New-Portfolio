import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import RevealHeading from '@/components/bits/RevealHeading'
import { CAPABILITY_PATCHES } from '@/data/portfolio'

/**
 * Section (`#capabilities`) — Zero-Glitch, Slow, Butter-Smooth Engineering Patchbay:
 *  - Explicit `flex-basis: 0%` (`flex: 4.8 1 0%` vs `0.78 1 0%`) eliminates intrinsic-width snapping
 *  - Expanded editorial dossier lives inside a fixed-width masked stage (`w-[560px] xl:w-[640px]`),
 *    so text NEVER wraps, crushes, or re-mounts mid-transition!
 *  - 1200ms silky Swiss deceleration + 180ms hover-dwell anti-bounce timer prevents strip flicker
 *    when moving across adjacent cards.
 */
export default function CapabilitiesPatchbaySection() {
  const [activeSlug, setActiveSlug] = useState<string>(CAPABILITY_PATCHES[0].slug)
  const hoverTimerRef = useRef<number>(0)
  const lockUntilRef = useRef<number>(0)

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current)
    }
  }, [])

  const scheduleHoverOpen = (slug: string) => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current)
    if (slug === activeSlug) return
    const now = performance.now()
    const waitMs = now < lockUntilRef.current ? 260 : 165
    hoverTimerRef.current = window.setTimeout(() => {
      lockUntilRef.current = performance.now() + 420
      setActiveSlug(slug)
    }, waitMs)
  }

  const cancelHoverOpen = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = 0
    }
  }

  const openImmediate = (slug: string) => {
    cancelHoverOpen()
    lockUntilRef.current = performance.now() + 300
    setActiveSlug(slug)
  }

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Monumental Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              02 / Capability Patchbay
            </span>

            <RevealHeading
              id="capabilities-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'SIX WAYS' }, { text: 'I DELIVER.', accent: true }]}
            />
          </div>

          <p className="max-w-[44ch] font-sans text-[16px] leading-[1.65] text-[var(--ink-muted)] lg:text-right sm:text-[17px]">
            Rest your cursor on any strip for a calm, smooth reveal — from full-stack apps and
            graphic designing to platform ops and custom workstation builds.
          </p>
        </div>

        {/* Desktop Zero-Glitch Slow Curtain-Masked Horizontal Strips (>= lg) */}
        <div
          onMouseLeave={cancelHoverOpen}
          className="mt-12 hidden h-[550px] gap-3 lg:flex"
        >
          {CAPABILITY_PATCHES.map((patch) => {
            const expanded = patch.slug === activeSlug
            return (
              <div
                key={patch.slug}
                onMouseEnter={() => scheduleHoverOpen(patch.slug)}
                onClick={() => {
                  if (!expanded) openImmediate(patch.slug)
                }}
                style={{
                  flexGrow: expanded ? 4.8 : 0.78,
                  flexShrink: 1,
                  flexBasis: '0%',
                  transition:
                    'flex-grow 1200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 550ms ease, background-color 550ms ease, box-shadow 650ms ease',
                }}
                className={`relative min-w-0 overflow-hidden rounded-[34px] border ${
                  expanded
                    ? 'border-[var(--accent-ink)] bg-[var(--surface-1)] shadow-[var(--card-shadow)]'
                    : 'cursor-pointer border-[var(--border-subtle)] bg-[var(--surface-well)] hover:border-[var(--border-strong)]'
                }`}
              >
                {/* Top Strip Index + Active Beacon (Always Mounted, Zero Jump) */}
                <div className="relative z-20 flex items-center justify-between gap-2 px-7 pt-7">
                  <span
                    className={`font-hero text-[2.15rem] leading-none tabular-nums transition-colors duration-700 ${
                      expanded ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-ghost)]'
                    }`}
                  >
                    {patch.index}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-700 ${
                      expanded
                        ? 'bg-[var(--accent-fill)] ring-1 ring-black/20 shadow-[0_0_12px_var(--accent-glow)]'
                        : 'bg-[var(--border-strong)]'
                    }`}
                  />
                </div>

                {/* Collapsed Vertical Title Spine (Always Mounted, Smooth Crossfade) */}
                <button
                  type="button"
                  tabIndex={expanded ? -1 : 0}
                  aria-label={`Expand ${patch.title}`}
                  onClick={() => openImmediate(patch.slug)}
                  style={{
                    transition: 'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-between pt-20 pb-7 ${
                    expanded ? 'pointer-events-none opacity-0' : 'opacity-100'
                  }`}
                >
                  <span
                    className="my-auto font-hero text-[1.4rem] tracking-[0.06em] whitespace-nowrap text-[var(--ink-muted)] uppercase transition-colors duration-300 hover:text-[var(--ink-primary)]"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                  >
                    {patch.title}
                  </span>
                  <span className="font-mono text-[9.5px] font-bold tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                    {patch.tag}
                  </span>
                </button>

                {/* Expanded Fixed-Width Masked Editorial Stage (ZERO Reflow, ZERO Wrapping Glitch!) */}
                <div
                  aria-hidden={!expanded}
                  style={{
                    transition: expanded
                      ? 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) 240ms, transform 820ms cubic-bezier(0.22, 1, 0.36, 1) 180ms'
                      : 'opacity 220ms ease 0ms, transform 280ms ease 0ms',
                    opacity: expanded ? 1 : 0,
                    transform: expanded ? 'translate3d(0, 0, 0)' : 'translate3d(12px, 0, 0)',
                  }}
                  className={`absolute inset-x-0 top-[76px] bottom-0 z-20 flex w-[476px] max-w-none flex-col justify-between px-7 pt-3 pb-7 xl:w-[610px] 2xl:w-[680px] ${
                    expanded ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <div>
                    <span className="inline-block rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[var(--accent-ink)] uppercase">
                      {patch.tag}
                    </span>

                    <h3 className="mt-3.5 font-hero text-[clamp(2.2rem,3.3vw,3.2rem)] leading-[0.92] tracking-[0.015em] text-[var(--ink-primary)] uppercase">
                      {patch.title}
                    </h3>

                    <p className="mt-3.5 max-w-[46ch] font-sans text-[15px] leading-[1.65] text-[var(--ink-muted)]">
                      {patch.summary}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      {patch.deliverables.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-2.5"
                        >
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[11px] leading-snug font-semibold text-[var(--ink-primary)]">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {patch.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-1 font-mono text-[10px] font-semibold text-[var(--ink-secondary)]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      tabIndex={expanded ? 0 : -1}
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent('lead:prefill', {
                            detail: { what: patch.leadValue },
                          }),
                        )
                      }
                      className="btn-lime-primary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase"
                    >
                      <span>Discuss</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Mobile & Tablet Smooth Accordion Strips (< lg) */}
        <div className="mt-10 space-y-3 lg:hidden">
          {CAPABILITY_PATCHES.map((patch) => {
            const expanded = patch.slug === activeSlug
            return (
              <div
                key={patch.slug}
                className={`overflow-hidden rounded-[26px] border transition-colors duration-300 ${
                  expanded
                    ? 'border-[var(--accent-ink)] bg-[var(--surface-1)] shadow-[var(--card-shadow)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-well)]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => openImmediate(patch.slug)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4.5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`font-hero text-[1.75rem] leading-none tabular-nums ${
                        expanded ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-ghost)]'
                      }`}
                    >
                      {patch.index}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-hero text-[1.35rem] leading-tight text-[var(--ink-primary)] uppercase">
                        {patch.title}
                      </p>
                      <p className="font-mono text-[9.5px] font-bold tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                        {patch.tag}
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      expanded
                        ? 'bg-[var(--accent-fill)] ring-1 ring-black/20'
                        : 'bg-[var(--border-strong)]'
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[var(--border-subtle)] px-5 pt-4 pb-5">
                        <p className="font-sans text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
                          {patch.summary}
                        </p>
                        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {patch.deliverables.map((item) => (
                            <div
                              key={item}
                              className="flex items-center gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-2"
                            >
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]"
                                aria-hidden="true"
                              />
                              <span className="font-mono text-[11px] font-semibold text-[var(--ink-primary)]">
                                {item}
                              </span>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(
                              new CustomEvent('lead:prefill', {
                                detail: { what: patch.leadValue },
                              }),
                            )
                          }
                          className="btn-lime-primary mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase"
                        >
                          <span>Discuss {patch.tag}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
