import { useEffect, useRef } from 'react'
import {
  COMPACT_VP_QUERY,
  detectDeviceProfile,
  REDUCED_MOTION_QUERY,
  TOUCH_ONLY_QUERY,
} from '@/lib/perf'
import { useTheme } from '@/lib/theme'

/**
 * Single Unified Tactile Cursor (Desktop fine pointer only):
 *  - ONE single DOM element (zero split dot + trailing square/ring!)
 *  - Tight 1:1 pointer tracking (GPU translate3d, 0% CPU when idle)
 *  - z-[220] so it renders cleanly ABOVE the ⌘K Command Palette (z-[110])
 *  - DARK ("Obsidian Field"):  Single crisp Acid-Lime orb -> expands subtly on hover -> smoked pill on [data-cursor]
 *  - LIGHT ("Terracotta Clay"): Single crisp International Vermilion marker with Espresso rim -> Espresso pill on [data-cursor]
 *  - Yields cleanly to native I-beam on inputs & native pointer inside top-layer <dialog>
 */
export function PrecisionCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const theme = useTheme()
  const isLight = theme === 'light'

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches
    const compactViewport = window.matchMedia(COMPACT_VP_QUERY).matches || window.innerWidth < 900
    if (!finePointer || reduced || compactViewport) return

    const profile = detectDeviceProfile({
      touchOnly: window.matchMedia(TOUCH_ONLY_QUERY).matches,
      reducedMotion: reduced,
      mobileViewport: compactViewport,
    })
    if (profile.initialTier >= 3) return

    const cursor = cursorRef.current
    const labelEl = labelRef.current
    if (!cursor || !labelEl) return

    let enabled = true
    let visible = false
    let pressed = false
    let hoveringInteractive = false
    let activeLabel = ''
    let pointerX = -100
    let pointerY = -100

    const root = document.documentElement
    root.classList.add('precision-cursor-active')

    const applyTransform = () => {
      const scale = pressed ? 0.9 : 1
      cursor.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%) scale(${scale})`
    }

    const applyVisualState = () => {
      if (!visible || !enabled) {
        cursor.style.opacity = '0'
        return
      }

      cursor.style.opacity = '1'
      if (activeLabel) {
        cursor.dataset.mode = 'pill'
        labelEl.textContent = activeLabel
      } else if (hoveringInteractive) {
        cursor.dataset.mode = 'hover'
        labelEl.textContent = ''
      } else {
        cursor.dataset.mode = 'idle'
        labelEl.textContent = ''
      }
      cursor.dataset.pressed = pressed ? 'true' : 'false'
      applyTransform()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!enabled || (e.pointerType !== 'mouse' && e.pointerType !== 'pen')) {
        visible = false
        applyVisualState()
        return
      }

      pointerX = e.clientX
      pointerY = e.clientY

      const target = e.target as Element | null
      const inInput = Boolean(target?.closest('input, textarea, select'))
      const inNativeDialog = Boolean(target?.closest('dialog[open]'))
      if (inInput || inNativeDialog) {
        visible = false
        applyVisualState()
        return
      }

      visible = true
      const customTag = target?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? ''
      const interactive = Boolean(target?.closest('a, button, summary, [role="button"]'))

      activeLabel = customTag.toUpperCase()
      hoveringInteractive = interactive
      applyVisualState()
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!enabled || (e.pointerType !== 'mouse' && e.pointerType !== 'pen')) return
      pointerX = e.clientX
      pointerY = e.clientY
      pressed = true
      applyVisualState()
    }

    const onPointerUp = () => {
      pressed = false
      applyVisualState()
    }

    const hideCursor = () => {
      visible = false
      pressed = false
      activeLabel = ''
      hoveringInteractive = false
      applyVisualState()
    }

    const onResize = () => {
      const shouldEnable = window.innerWidth >= 900
      if (shouldEnable === enabled) return
      enabled = shouldEnable
      if (!enabled) {
        visible = false
        root.classList.remove('precision-cursor-active')
        applyVisualState()
      } else {
        root.classList.add('precision-cursor-active')
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerUp, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('blur', hideCursor)
    document.addEventListener('pointerleave', hideCursor)
    document.addEventListener('mouseleave', hideCursor)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', hideCursor)
      document.removeEventListener('pointerleave', hideCursor)
      document.removeEventListener('mouseleave', hideCursor)
      root.classList.remove('precision-cursor-active')
    }
  }, [])

  return (
    <div
      ref={cursorRef}
      data-mode="idle"
      data-pressed="false"
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[220] flex items-center justify-center opacity-0 transition-[width,height,background-color,border-color,border-radius,opacity,padding,box-shadow] duration-150 ease-out will-change-transform ${
        isLight
          ? 'data-[mode=idle]:h-[14px] data-[mode=idle]:w-[14px] data-[mode=idle]:rounded-[4px] data-[mode=idle]:border-[1.5px] data-[mode=idle]:border-[#191410] data-[mode=idle]:bg-[#D9381E] data-[mode=idle]:shadow-[2px_2px_0_#191410] data-[mode=hover]:h-[22px] data-[mode=hover]:w-[22px] data-[mode=hover]:rounded-[6px] data-[mode=hover]:border-[1.5px] data-[mode=hover]:border-[#191410] data-[mode=hover]:bg-[#D9381E]/25 data-[mode=hover]:shadow-[2px_2px_0_#191410] data-[mode=pill]:h-[30px] data-[mode=pill]:w-auto data-[mode=pill]:rounded-[8px] data-[mode=pill]:border-[1.5px] data-[mode=pill]:border-[#191410] data-[mode=pill]:bg-[#191410] data-[mode=pill]:px-3 data-[mode=pill]:shadow-[3px_3px_0_#D9381E]'
          : 'rounded-full data-[mode=idle]:h-[12px] data-[mode=idle]:w-[12px] data-[mode=idle]:border data-[mode=idle]:border-black/25 data-[mode=idle]:bg-[#C8FF00] data-[mode=idle]:shadow-[0_0_14px_rgba(200,255,0,0.65)] data-[mode=hover]:h-[24px] data-[mode=hover]:w-[24px] data-[mode=hover]:border-[1.5px] data-[mode=hover]:border-[#C8FF00] data-[mode=hover]:bg-[#C8FF00]/18 data-[mode=hover]:shadow-[0_0_18px_rgba(200,255,0,0.45)] data-[mode=pill]:h-[30px] data-[mode=pill]:w-auto data-[mode=pill]:border data-[mode=pill]:border-[#C8FF00]/65 data-[mode=pill]:bg-[#0B0E0B]/95 data-[mode=pill]:px-3 data-[mode=pill]:shadow-[0_10px_28px_rgba(0,0,0,0.6)]'
      }`}
    >
      <span
        ref={labelRef}
        className={`whitespace-nowrap font-mono text-[9.5px] font-bold tracking-[0.14em] uppercase ${
          isLight ? 'text-[#F2ECE0]' : 'text-[#C8FF00]'
        }`}
      />
    </div>
  )
}
