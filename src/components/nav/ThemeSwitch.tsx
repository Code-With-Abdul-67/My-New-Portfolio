import type { MouseEvent as ReactMouseEvent } from 'react'
import { Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'
import { toggleThemeWithIris, useTheme } from '@/lib/theme'

export interface ThemeSwitchProps {
  compact?: boolean
}

/**
 * Tactile Hardware Edition Switch (`Obsidian Field` Dark <-> `Terracotta Clay` Light):
 *  - Triggers radial View Transitions iris wipe & live 3D keyboard shader morph
 */
export default function ThemeSwitch({ compact = false }: ThemeSwitchProps) {
  const theme = useTheme()
  const isLight = theme === 'light'

  const handleToggle = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    toggleThemeWithIris({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    })
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isLight ? 'Switch to Obsidian Dark theme' : 'Switch to Terracotta Light theme'}
      aria-pressed={isLight}
      title={
        isLight
          ? 'Terracotta Clay Light — switch to Obsidian Dark'
          : 'Obsidian Field Dark — switch to Terracotta Light'
      }
      className="relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface-well)] p-1 transition-colors hover:border-[var(--accent-ink)]"
    >
      <span
        className={`relative z-10 flex h-7 items-center justify-center gap-1.5 rounded-full px-2 font-mono text-[10px] font-bold transition-colors ${
          !isLight ? 'text-[var(--accent-on-fill)]' : 'text-[var(--ink-muted)]'
        }`}
      >
        {!isLight && (
          <motion.span
            layoutId="theme-switch-thumb"
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            className="absolute inset-0 -z-10 rounded-full bg-[var(--accent-fill)] shadow-[0_2px_10px_var(--accent-glow)]"
          />
        )}
        <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {!compact && <span className="hidden xl:inline">DARK</span>}
      </span>

      <span
        className={`relative z-10 flex h-7 items-center justify-center gap-1.5 rounded-full px-2 font-mono text-[10px] font-bold transition-colors ${
          isLight ? 'text-[var(--accent-on-fill)]' : 'text-[var(--ink-muted)]'
        }`}
      >
        {isLight && (
          <motion.span
            layoutId="theme-switch-thumb"
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            className="absolute inset-0 -z-10 rounded-full bg-[var(--accent-fill)] shadow-[0_2px_10px_var(--accent-glow)]"
          />
        )}
        <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {!compact && <span className="hidden xl:inline">CLAY</span>}
      </span>
    </button>
  )
}
