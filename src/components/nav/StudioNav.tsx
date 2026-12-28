import { useEffect, useState } from 'react'
import { ArrowUpRight, Command, Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import ThemeSwitch from '@/components/nav/ThemeSwitch'
import { NAV_LINKS, PROFILE } from '@/data/portfolio'
import { subscribeFlowLayout, subscribeFlowScroll } from '@/lib/flow-layout'

/**
 * Dual-Theme Floating Hardware Dock:
 *  - Left: AB monogram + Abdul Baseer (strictly single-line across all viewports)
 *  - Center: 5 clean pill tabs (Home · Work · Craft · Journey · Contact)
 *  - Right: Tactile `☀/☾` Theme Switch + `⌘K` Command Palette trigger + Primary CTA + Mobile Drawer
 */
export default function StudioNav() {
  const [activeId, setActiveId] = useState<string>('hero')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const ids: string[] = NAV_LINKS.map((item) => item.id)
    let tops: { id: string; top: number }[] = []

    const measure = () => {
      tops = ids
        .map((id) => {
          const el = document.getElementById(id)
          if (!el) return null
          return { id, top: el.getBoundingClientRect().top + window.scrollY }
        })
        .filter((entry): entry is { id: string; top: number } => entry !== null)
    }

    const sync = () => {
      if (tops.length === 0) measure()
      const sy = window.scrollY
      setScrolled(sy > 40)

      const vh = window.innerHeight || 800
      const docBottom = document.documentElement.scrollHeight - vh
      if (docBottom > 120 && sy >= docBottom - 60 && tops.length > 0) {
        setActiveId(tops[tops.length - 1].id)
        return
      }

      const probe = sy + vh * 0.36
      let current = tops[0]?.id ?? 'hero'
      for (let i = 0; i < tops.length; i++) {
        if (tops[i].top <= probe) current = tops[i].id
      }
      setActiveId((prev) => (prev === current ? prev : current))
    }

    measure()
    sync()
    const rafId = window.requestAnimationFrame(() => {
      measure()
      sync()
    })

    const unsubScroll = subscribeFlowScroll(sync)
    const unsubLayout = subscribeFlowLayout(() => {
      measure()
      sync()
    })
    window.addEventListener('resize', measure, { passive: true })

    return () => {
      window.cancelAnimationFrame(rafId)
      unsubScroll()
      unsubLayout()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-[60] px-3 pt-3 sm:px-7 sm:pt-4">
      <div
        className={`mx-auto flex max-w-[1440px] items-center justify-between gap-2 rounded-full border px-2 py-2 transition-all duration-300 sm:gap-3 sm:px-3 ${
          scrolled
            ? 'border-[var(--border-strong)] bg-[var(--surface-1-glass)] shadow-[var(--card-shadow)] backdrop-blur-xl'
            : 'border-[var(--border-subtle)] bg-[var(--surface-1-glass)] backdrop-blur-md'
        }`}
      >
        {/* Left: Monogram Identity Pill */}
        <a
          href="#hero"
          className="inline-flex shrink-0 items-center gap-2 rounded-full py-1 pr-1.5 pl-1 text-[var(--ink-primary)] no-underline transition-opacity hover:opacity-90 sm:gap-2.5 sm:pr-3 sm:pl-1.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/15 bg-[var(--accent-fill)] font-display text-[11px] font-black text-[var(--accent-on-fill)]">
            AB
          </span>
          <span className="flex flex-col leading-none">
            <span className="whitespace-nowrap font-display text-[11.5px] font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[12px]">
              {PROFILE.displayName}
            </span>
            <span className="mt-0.5 hidden items-center gap-1.5 font-mono text-[8.5px] tracking-[0.12em] text-[var(--ink-muted)] uppercase sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-ink)]" />
              {PROFILE.status}
            </span>
          </span>
        </a>

        {/* Center: Desktop Pill Tabs */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveId(link.id)}
                className={`relative z-10 rounded-full px-3.5 py-1.5 font-sans text-[13px] font-semibold no-underline transition-colors ${
                  isActive
                    ? 'text-[var(--nav-pill-ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="studio-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--nav-pill-bg)]"
                  />
                )}
                {link.label}
              </a>
            )
          })}
        </nav>

        {/* Right: Hardware Theme Toggle + ⌘K + Primary CTA + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeSwitch compact />

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('palette:open'))}
            aria-label="Open command palette"
            title="Command Palette (Ctrl+K)"
            className="hidden h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-3 font-mono text-[10.5px] font-bold text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--ink-primary)] md:inline-flex"
          >
            <Command className="h-3 w-3" aria-hidden="true" />
            <span>K</span>
          </button>

          <button
            type="button"
            data-lead="Full-Stack Build"
            className="btn-lime-primary inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 font-sans text-[11.5px] font-bold sm:px-4 sm:text-[12.5px]"
          >
            <span className="sm:hidden">Talk</span>
            <span className="hidden sm:inline">Get in touch</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-well)] text-[var(--ink-primary)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Rounded Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-[1440px] rounded-[26px] border border-[var(--border-strong)] bg-[var(--surface-1)] p-4 shadow-[var(--card-shadow)] backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => {
                      setActiveId(link.id)
                      setMobileOpen(false)
                    }}
                    className={`rounded-full px-4 py-2.5 text-center font-sans text-sm font-semibold no-underline ${
                      isActive
                        ? 'bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--surface-well)] text-[var(--ink-primary)]'
                    }`}
                  >
                    {link.label}
                  </a>
                )
              })}
              <a
                href={PROFILE.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 font-mono text-xs font-bold text-[var(--accent-ink)] no-underline"
              >
                <span>Resume PDF</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
