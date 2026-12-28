import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Cpu, Layers, ShieldCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import AnodizedSurface from '@/components/bits/AnodizedSurface'
import RevealHeading from '@/components/bits/RevealHeading'
import PipelineConnector from '@/components/craft/PipelineConnector'
import {
  OPS_SYSTEMS,
  PIPELINE_NODES,
  STACK_KEYCAPS,
  type StackLayer,
} from '@/data/portfolio'
import { playKeyClick, unlockHeroAudio } from '@/lib/keySound'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

gsap.registerPlugin(ScrollTrigger)

type LayerFilter = 'all' | StackLayer

const LAYER_TABS: readonly { id: LayerFilter; label: string }[] = [
  { id: 'all', label: 'All 16' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend & DB' },
  { id: 'ops', label: 'Design & Ops' },
]

/**
 * Section 3 (`#craft`) — Dual-Theme Craft Lab & 15-Key PBT Mechanical Deck:
 *  - Smoked anodized keycaps in Obsidian Dark; raised White PBT ceramic keycaps in Chalk Light
 *  - Animated SVG signal beam across the 4 Full-Stack Architecture layers
 *  - GSAP wave boot sequence + mechanical click sound + smoked-OLED project usage display
 */
export default function CraftKeycapSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeNodeId, setActiveNodeId] = useState<string>(PIPELINE_NODES[0].id)
  const [layerFilter, setLayerFilter] = useState<LayerFilter>('all')
  const [selectedKeyId, setSelectedKeyId] = useState<string>(STACK_KEYCAPS[0].id)

  const activeNodeIndex = Math.max(
    0,
    PIPELINE_NODES.findIndex((node) => node.id === activeNodeId),
  )
  const activeNode = PIPELINE_NODES[activeNodeIndex] ?? PIPELINE_NODES[0]
  const selectedKey =
    STACK_KEYCAPS.find((cap) => cap.id === selectedKeyId) ?? STACK_KEYCAPS[0]

  useEffect(() => {
    const el = sectionRef.current
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('[data-craft-panel]')
      gsap.fromTo(
        panels,
        { y: 42, opacity: 0.08 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el.querySelector('[data-craft-grid]'),
            start: 'top 84%',
            once: true,
          },
        },
      )

      const keycaps = gsap.utils.toArray<HTMLElement>('[data-keycap-item]')
      gsap.fromTo(
        keycaps,
        { y: 28, scale: 0.92, opacity: 0.05 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: { amount: 0.52, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el.querySelector('[data-keycap-tray]'),
            start: 'top 84%',
            once: true,
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [])

  const pressKeycap = (id: string) => {
    setSelectedKeyId(id)
    unlockHeroAudio()
    playKeyClick('down', 1)
  }

  return (
    <section
      id="craft"
      ref={sectionRef}
      aria-labelledby="craft-heading"
      className="relative z-20 bg-[var(--bg-canvas)] px-4 py-24 transition-colors duration-300 sm:px-7 sm:py-32 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Monumental Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-subtle)] pb-12 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-1)] px-4 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-[var(--accent-ink)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              05 / Craft &amp; Toolchain
            </span>

            <RevealHeading
              id="craft-heading"
              counterScroll
              className="mt-6"
              lines={[{ text: 'CRAFTED' }, { text: 'END-TO-END.', accent: true }]}
            />
          </div>

          <p className="max-w-[44ch] font-sans text-[16px] leading-[1.65] text-[var(--ink-muted)] lg:text-right sm:text-[17.5px]">
            From high-craft React interfaces and relational PostgreSQL systems to enterprise JIRA,
            Okta, and AWS cloud operations.
          </p>
        </div>

        {/* Top Dual-Role Monumental Stages */}
        <div data-craft-grid="" className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Panel A: Full-Stack Product Architecture */}
          <div data-craft-panel="" className="lg:col-span-7">
            <AnodizedSurface className="flex h-full flex-col justify-between rounded-[36px] p-7 sm:rounded-[40px] sm:p-10">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                      <Layers className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-hero text-[1.8rem] leading-none tracking-[0.02em] text-[var(--ink-primary)] uppercase sm:text-[2.15rem]">
                        Full-Stack Architecture
                      </h3>
                      <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                        Hover or click any layer to trace the signal path
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--accent-ink)]">
                    UI → API → PG → AI
                  </span>
                </div>

                <PipelineConnector activeIndex={activeNodeIndex} count={PIPELINE_NODES.length} />

                {/* Big Tactile 4-Node Signal Grid */}
                <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {PIPELINE_NODES.map((node) => {
                    const isActive = node.id === activeNode.id
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setActiveNodeId(node.id)}
                        onMouseEnter={() => setActiveNodeId(node.id)}
                        className={`flex min-h-[138px] cursor-pointer flex-col justify-between rounded-[24px] border p-4.5 text-left transition-all duration-200 ${
                          isActive
                            ? 'border-[var(--accent-ink)] bg-[var(--accent-soft)] shadow-[0_14px_30px_-18px_var(--accent-glow)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-well)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-hero text-[1.6rem] leading-none ${
                              isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-ghost)]'
                            }`}
                          >
                            {node.step}
                          </span>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isActive
                                ? 'bg-[var(--accent-fill)] ring-1 ring-black/20'
                                : 'bg-[var(--border-strong)]'
                            }`}
                          />
                        </div>
                        <div className="mt-5">
                          <p className="font-display text-[14.5px] font-extrabold text-[var(--ink-primary)]">
                            {node.label}
                          </p>
                          <p className="mt-1 font-mono text-[10px] leading-snug text-[var(--ink-muted)]">
                            {node.sub}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Generous Signal Readout Strip */}
              <div className="mt-6 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-5 py-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeNode.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <span className="shrink-0 rounded-full border border-black/15 bg-[var(--accent-fill)] px-3 py-1 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[var(--accent-on-fill)] uppercase">
                      {activeNode.step} · {activeNode.label}
                    </span>
                    <p className="font-sans text-[15px] leading-relaxed text-[var(--ink-primary)]">
                      {activeNode.detail}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </AnodizedSurface>
          </div>

          {/* Panel B: Platform Ops & Security */}
          <div data-craft-panel="" className="lg:col-span-5">
            <AnodizedSurface className="flex h-full flex-col justify-between rounded-[36px] p-7 sm:rounded-[40px] sm:p-10">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-3.5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-hero text-[1.8rem] leading-none tracking-[0.02em] text-[var(--ink-primary)] uppercase sm:text-[2.15rem]">
                      Platform Ops
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                      Daily production &amp; security reliability
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] font-bold text-[var(--accent-ink)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
                  ONLINE
                </span>
              </div>

              <ul className="mt-8 space-y-3">
                {OPS_SYSTEMS.map((sys) => (
                  <li
                    key={sys.name}
                    className="flex items-start justify-between gap-4 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-well)] px-5 py-4 transition-colors hover:border-[var(--accent-border)]"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-[14.5px] font-extrabold text-[var(--ink-primary)]">
                        {sys.name}
                      </p>
                      <p className="mt-1 font-sans text-[13.5px] leading-snug text-[var(--ink-muted)]">
                        {sys.detail}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--status-dot)] ring-1 ring-black/20"
                    />
                  </li>
                ))}
              </ul>
            </AnodizedSurface>
          </div>
        </div>

        {/* Monumental Tactile 15-Key PBT Mechanical Deck */}
        <div data-keycap-tray="" className="mt-8">
          <AnodizedSurface className="rounded-[36px] p-6 sm:rounded-[44px] sm:p-10 lg:p-12">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-well)] text-[var(--accent-ink)]">
                  <Cpu className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-hero text-[2rem] leading-none tracking-[0.02em] text-[var(--ink-primary)] uppercase sm:text-[2.5rem]">
                    Tactile Toolchain Deck
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    Press any mechanical keycap below to inspect real project usage
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Highlight toolchain layer"
                className="inline-flex flex-wrap gap-1.5 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-1.5 sm:rounded-full"
              >
                {LAYER_TABS.map((tab) => {
                  const active = layerFilter === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setLayerFilter(tab.id)
                        if (tab.id !== 'all') {
                          const firstInLayer = STACK_KEYCAPS.find((k) => k.layer === tab.id)
                          if (firstInLayer) setSelectedKeyId(firstInLayer.id)
                        }
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1.5 font-mono text-[10px] font-bold transition-colors sm:px-4 sm:py-2 sm:text-[10.5px] ${
                        active
                          ? 'border border-black/15 bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Recessed Keyboard Well — Symmetrical 4x4 Desktop / 2x8 Mobile 16-Key Deck */}
            <div className="mt-8 rounded-[30px] border border-[var(--border-subtle)] bg-[var(--surface-well)] p-4 sm:p-6 lg:p-7">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
                {STACK_KEYCAPS.map((cap) => {
                  const isSelected = cap.id === selectedKey.id
                  const isHighlighted = layerFilter === 'all' || cap.layer === layerFilter

                  return (
                    <button
                      key={cap.id}
                      type="button"
                      data-keycap-item=""
                      data-pressed={isSelected ? 'true' : 'false'}
                      data-cursor="PRESS"
                      onClick={() => pressKeycap(cap.id)}
                      className={`keycap-btn flex min-h-[96px] cursor-pointer flex-col justify-between p-3.5 text-left sm:min-h-[120px] sm:p-5 ${
                        isHighlighted ? 'opacity-100' : 'opacity-30 hover:opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[10px] font-bold tracking-[0.14em] sm:text-[10.5px] sm:tracking-[0.16em] ${
                            isSelected ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
                          }`}
                        >
                          {cap.code}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full transition-all ${
                            isSelected
                              ? 'bg-[var(--accent-fill)] ring-1 ring-black/20'
                              : isHighlighted && layerFilter !== 'all'
                                ? 'bg-[var(--accent-ink)]/70'
                                : 'bg-[var(--border-strong)]'
                          }`}
                        />
                      </div>
                      <span className="mt-4 block font-display text-[12.5px] leading-tight font-extrabold tracking-[-0.015em] text-[var(--ink-primary)] sm:mt-5 sm:text-[15.5px]">
                        {cap.name}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Smoked Hardware OLED Readout Bar (Consistent High-Contrast Display in Both Editions) */}
              <div className="mt-6 rounded-[22px] border border-white/12 bg-[#0B0E0B] px-5 py-5 text-[#ECEEE8] sm:px-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedKey.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-[var(--accent-fill)] px-3.5 py-1 font-mono text-[11px] font-bold text-[var(--accent-on-fill)] uppercase">
                        {selectedKey.name}
                      </span>
                      <span className="font-mono text-[10.5px] font-semibold text-[#8D968F] uppercase">
                        {selectedKey.layerLabel}
                      </span>
                      <span className="hidden text-white/20 sm:inline">·</span>
                      <p className="font-sans text-[15px] leading-snug text-[#ECEEE8] sm:text-[16px]">
                        {selectedKey.usage}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--accent-fill)]">
                      {selectedKey.projects}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </AnodizedSurface>
        </div>
      </div>
    </section>
  )
}
