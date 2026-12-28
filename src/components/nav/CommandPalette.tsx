import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Code2,
  Compass,
  Copy,
  FileText,
  Mail,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { ALL_SECTIONS, PROFILE, PROJECTS } from '@/data/portfolio'
import { toggleThemeWithIris, useTheme } from '@/lib/theme'

interface PaletteAction {
  id: string
  group: 'Navigation' | 'Actions' | 'Projects'
  label: string
  hint: string
  run: () => void
}

/**
 * Global `⌘K` / `Ctrl+K` Spotlight Command Palette:
 *  - Opens via `Cmd/Ctrl + K` or `window.dispatchEvent(new CustomEvent('palette:open'))`
 *  - Lets visitors jump to sections, flip Light/Dark hardware editions, copy email,
 *    open Resume PDF, or launch any of Abdul's 5 projects.
 */
export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const theme = useTheme()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
        setQuery('')
        setActiveIdx(0)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    const onOpenEvent = () => {
      setOpen(true)
      setQuery('')
      setActiveIdx(0)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('palette:open', onOpenEvent)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('palette:open', onOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40)
    return () => window.clearTimeout(timer)
  }, [open])

  const actions = useMemo<PaletteAction[]>(() => {
    const navItems: PaletteAction[] = ALL_SECTIONS.map((link) => ({
      id: `nav-${link.id}`,
      group: 'Navigation',
      label: link.label,
      hint: link.href,
      run: () => {
        setOpen(false)
        const target = document.getElementById(link.id)
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      },
    }))

    const quickItems: PaletteAction[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label:
          theme === 'dark'
            ? 'Switch to Terracotta Light Edition'
            : 'Switch to Obsidian Dark Edition',
        hint: theme === 'dark' ? 'CLAY' : 'DARK',
        run: () => {
          setOpen(false)
          toggleThemeWithIris()
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: copied ? 'Email Copied to Clipboard' : `Copy ${PROFILE.email}`,
        hint: 'EMAIL',
        run: () => {
          void navigator.clipboard?.writeText(PROFILE.email)
          setCopied(true)
          window.setTimeout(() => {
            setCopied(false)
            setOpen(false)
          }, 700)
        },
      },
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'Open Resume PDF',
        hint: 'PDF ↗',
        run: () => {
          setOpen(false)
          window.open(PROFILE.resume, '_blank', 'noopener,noreferrer')
        },
      },
      {
        id: 'act-brief',
        group: 'Actions',
        label: 'Start a Project / Send Message',
        hint: 'DIALOG',
        run: () => {
          setOpen(false)
          window.dispatchEvent(
            new CustomEvent('lead:prefill', { detail: { what: 'Full-Stack Build' } }),
          )
        },
      },
    ]

    const projectItems: PaletteAction[] = PROJECTS.map((project) => ({
      id: `proj-${project.slug}`,
      group: 'Projects',
      label: `${project.index} · ${project.title}`,
      hint: project.live ? 'LIVE ↗' : 'GITHUB ↗',
      run: () => {
        setOpen(false)
        const url = project.live ?? project.code
        if (url) window.open(url, '_blank', 'noopener,noreferrer')
      },
    }))

    return [...quickItems, ...navItems, ...projectItems]
  }, [theme, copied])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    )
  }, [actions, query])

  const safeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1))

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered[safeIdx]) {
      e.preventDefault()
      filtered[safeIdx].run()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setOpen(false)}
          data-lenis-prevent=""
          className="fixed inset-0 z-[110] flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            key="palette-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[580px] overflow-hidden rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-1)] text-[var(--ink-primary)] shadow-[var(--card-shadow)]"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIdx(0)
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search sections, projects, or switch theme..."
                className="w-full bg-transparent font-sans text-[15px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Action List */}
            <div className="max-h-[55vh] overflow-y-auto p-2.5">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center font-mono text-xs text-[var(--ink-muted)]">
                  No matching commands.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === safeIdx
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={item.run}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] px-4 py-3 text-left transition-colors ${
                        selected
                          ? 'bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                          : 'text-[var(--ink-primary)] hover:bg-[var(--surface-well)]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            selected
                              ? 'bg-black/15 text-[var(--accent-on-fill)]'
                              : 'bg-[var(--surface-well)] text-[var(--accent-ink)]'
                          }`}
                        >
                          {item.id === 'act-theme' ? (
                            theme === 'dark' ? (
                              <Sun className="h-3.5 w-3.5" />
                            ) : (
                              <Moon className="h-3.5 w-3.5" />
                            )
                          ) : item.id === 'act-copy-email' ? (
                            copied ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )
                          ) : item.id === 'act-resume' ? (
                            <FileText className="h-3.5 w-3.5" />
                          ) : item.id === 'act-brief' ? (
                            <Mail className="h-3.5 w-3.5" />
                          ) : item.group === 'Projects' ? (
                            <Code2 className="h-3.5 w-3.5" />
                          ) : (
                            <Compass className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="truncate font-sans text-[14px] font-semibold">
                          {item.label}
                        </span>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold uppercase ${
                          selected ? 'text-[var(--accent-on-fill)]/85' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {item.hint}
                        {item.group === 'Projects' && <ArrowUpRight className="h-3 w-3" />}
                      </span>
                    </button>
                  )
                })
              )}
            </div>

            {/* Footer Shortcuts */}
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--surface-well)] px-5 py-2.5 font-mono text-[10px] text-[var(--ink-muted)]">
              <span>↑↓ Navigate · ↵ Run · Esc Close</span>
              <span>ABDUL BASEER // CMD</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
