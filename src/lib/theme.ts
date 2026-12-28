import { useSyncExternalStore } from 'react'
import { REDUCED_MOTION_QUERY } from '@/lib/perf'

export type ThemeMode = 'dark' | 'light'

const STORAGE_KEY = 'abdul-theme'
const listeners = new Set<() => void>()

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    const attr = document.documentElement.dataset.theme
    if (attr === 'light' || attr === 'dark') return attr
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'light'
}

let currentTheme: ThemeMode = readInitialTheme()

function applyDomTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = mode
  root.classList.toggle('dark', mode === 'dark')
  root.style.colorScheme = mode

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) {
    meta.content = mode === 'dark' ? '#070807' : '#DDD4C4'
  }
}

// Ensure DOM mirrors initial state immediately on module load
applyDomTheme(currentTheme)

export function getTheme(): ThemeMode {
  return currentTheme
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setTheme(next: ThemeMode) {
  if (next === currentTheme) return
  currentTheme = next
  applyDomTheme(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((fn) => fn())
}

interface ViewTransitionLike {
  ready: Promise<void>
}

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike
}

/**
 * Switches between Dark (`Obsidian Field`) and Light (`Chalk Studio`) with a smooth
 * circular iris wipe radiating out from the toggle coordinates via View Transitions API.
 * Gracefully falls back to instant swap on unsupported browsers or reduced-motion.
 */
export function toggleThemeWithIris(origin?: { x: number; y: number }) {
  const next: ThemeMode = currentTheme === 'dark' ? 'light' : 'dark'

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    setTheme(next)
    return
  }

  const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches
  const doc = document as DocumentWithVT

  if (reduced || typeof doc.startViewTransition !== 'function') {
    setTheme(next)
    return
  }

  const x = origin?.x ?? window.innerWidth - 96
  const y = origin?.y ?? 36
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const transition = doc.startViewTransition(() => {
    setTheme(next)
  })

  void transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${Math.ceil(maxRadius)}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 500,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {
      // Transition aborted or unsupported pseudo-element — theme already applied
    })
}

export function useTheme(): ThemeMode {
  return useSyncExternalStore(subscribeTheme, getTheme, () => 'light')
}
