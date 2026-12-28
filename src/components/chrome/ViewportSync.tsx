import { useEffect } from 'react'
import { emitFlowLayout } from '@/lib/flow-layout'
import {
  applyPerfAttribute,
  COMPACT_VP_QUERY,
  detectDeviceProfile,
  REDUCED_MOTION_QUERY,
  TOUCH_ONLY_QUERY,
} from '@/lib/perf'

const INSTAGRAM_RE = /instagram/i
const INAPP_RE = /fban|fbav|tiktok|snapchat|line\/|micromessenger|twitter/i
const SAFARI_RE = /^((?!chrome|android|crios|fxios).)*safari/i

/**
 * Stable mobile, Safari, and in-app WebView viewport lock + device tier tagging (`data-perf`).
 * Sets `--app-vh` and `--app-vw` on `<html>` while ignoring <= 150px browser chrome shifts
 * so sticky runways never jump or clip.
 */
export default function ViewportSync() {
  useEffect(() => {
    const html = document.documentElement
    const ua = navigator.userAgent || ''

    if (INSTAGRAM_RE.test(ua)) html.dataset.webview = 'instagram'
    else if (INAPP_RE.test(ua)) html.dataset.webview = 'inapp'

    if (SAFARI_RE.test(ua)) html.dataset.browser = 'safari'

    const syncPerf = () => {
      const profile = detectDeviceProfile({
        touchOnly: window.matchMedia(TOUCH_ONLY_QUERY).matches,
        reducedMotion: window.matchMedia(REDUCED_MOTION_QUERY).matches,
        mobileViewport: window.matchMedia(COMPACT_VP_QUERY).matches,
      })
      applyPerfAttribute(profile.initialTier)
    }
    syncPerf()

    let lastW = Math.round(window.innerWidth)
    let lastH = Math.round(window.visualViewport?.height || window.innerHeight)

    const commit = (w: number, h: number) => {
      lastW = w
      lastH = h
      html.style.setProperty('--app-vw', `${w}px`)
      html.style.setProperty('--app-vh', `${h}px`)
    }

    commit(lastW, lastH)

    let orientTimer = 0
    const onResize = () => {
      const w = Math.round(window.innerWidth)
      const h = Math.round(window.visualViewport?.height || window.innerHeight)
      if (Math.abs(w - lastW) >= 1 || Math.abs(h - lastH) > 150) {
        commit(w, h)
        syncPerf()
        emitFlowLayout()
      }
    }

    const onOrientationChange = () => {
      window.clearTimeout(orientTimer)
      orientTimer = window.setTimeout(() => {
        const w = Math.round(window.innerWidth)
        const h = Math.round(window.visualViewport?.height || window.innerHeight)
        commit(w, h)
        syncPerf()
        emitFlowLayout()
      }, 140)
    }

    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false
      return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
    }

    const onSelectStart = (e: Event) => {
      if (!isEditableTarget(e.target)) e.preventDefault()
    }

    const onDragStart = (e: DragEvent) => {
      if (!isEditableTarget(e.target)) e.preventDefault()
    }

    const onCopyOrCut = (e: ClipboardEvent) => {
      if (!isEditableTarget(e.target)) e.preventDefault()
    }

    const onContextMenu = (e: MouseEvent) => {
      const target = e.target
      if (target instanceof Element && target.closest('img, picture, svg, canvas, video')) {
        e.preventDefault()
      }
    }

    const onGuardKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || isEditableTarget(e.target)) return
      const key = e.key.toLowerCase()
      if (key === 'a' || key === 'c' || key === 'x') {
        e.preventDefault()
      }
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('orientationchange', onOrientationChange, { passive: true })
    document.addEventListener('selectstart', onSelectStart)
    document.addEventListener('dragstart', onDragStart)
    document.addEventListener('copy', onCopyOrCut)
    document.addEventListener('cut', onCopyOrCut)
    document.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('keydown', onGuardKeyDown)

    return () => {
      window.clearTimeout(orientTimer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onOrientationChange)
      document.removeEventListener('selectstart', onSelectStart)
      document.removeEventListener('dragstart', onDragStart)
      document.removeEventListener('copy', onCopyOrCut)
      document.removeEventListener('cut', onCopyOrCut)
      document.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('keydown', onGuardKeyDown)
    }
  }, [])

  return null
}
