import React, { useEffect, useRef, useState } from 'react'
import { useMotionValue, useSpring, useTransform } from 'framer-motion'
import { HeroCLI } from './HeroCLI'
import { emitHeroInput } from '@/lib/heroBus'
import { playKeyClick, unlockHeroAudio } from '@/lib/keySound'
import {
  COMPACT_VP_QUERY,
  detectDeviceProfile,
  REDUCED_MOTION_QUERY,
  TOUCH_ONLY_QUERY,
} from '@/lib/perf'

function LiteKeyboardFallback() {
  const keys = ['W', 'H', 'O', 'A', 'M', 'I', 'P', 'R', 'O', 'J', 'E', 'C', 'T', 'S']
  return (
    <div className="flex h-full w-full items-center justify-center px-4 lg:justify-start lg:pl-16">
      <div className="w-full max-w-[440px] rounded-[26px] border border-[var(--border-strong)] bg-[var(--surface-1)] p-5 shadow-[var(--card-shadow)]">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            Interactive 75% Mechanical Deck · Lite Mode
          </span>
          <span className="h-2 w-2 rounded-full bg-[var(--accent-ink)]" />
        </div>
        <div className="grid grid-cols-7 gap-2">
          {keys.map((ch, i) => (
            <button
              key={`${ch}-${i}`}
              type="button"
              onClick={() => {
                unlockHeroAudio()
                playKeyClick('down', 1)
                emitHeroInput({ kind: 'char', value: ch.toLowerCase() })
              }}
              className="keycap-btn flex h-11 cursor-pointer items-center justify-center font-mono text-xs font-bold text-[var(--ink-primary)]"
            >
              {ch}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export interface HalftoneCenterpieceProps {
  mouseX: ReturnType<typeof useMotionValue<number>>
  mouseY: ReturnType<typeof useMotionValue<number>>
}

export const HalftoneCenterpiece: React.FC<HalftoneCenterpieceProps> = ({ mouseX, mouseY }) => {
  const mountRef = useRef<HTMLDivElement>(null)
  const [useFallback, setUseFallback] = useState(false)

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.5 })
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.5 })

  const termRotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 12])
  const termRotateX = useTransform(smoothY, [-0.5, 0.5], [10, -8])
  const termTranslateX = useTransform(smoothX, [-0.5, 0.5], [-18, 22])
  const termTranslateY = useTransform(smoothY, [-0.5, 0.5], [-12, 16])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches
    const profile = detectDeviceProfile({
      touchOnly: window.matchMedia(TOUCH_ONLY_QUERY).matches,
      reducedMotion: prefersReduced,
      mobileViewport: window.matchMedia(COMPACT_VP_QUERY).matches,
    })

    if (profile.initialTier >= 3 && !profile.mobileHeroOnly) {
      window.requestAnimationFrame(() => setUseFallback(true))
      return
    }

    let cancelled = false
    let cleanup: (() => void) | null = null

    void import('@/lib/keyboardScene')
      .then(({ mountKeyboardScene }) => {
        if (cancelled) return
        cleanup = mountKeyboardScene({
          container,
          profile,
          prefersReduced,
          smoothX,
          smoothY,
        })
        if (!cleanup) setUseFallback(true)
      })
      .catch(() => {
        if (!cancelled) setUseFallback(true)
      })

    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [smoothX, smoothY])

  return (
    <div className="relative w-full sm:h-[420px] md:h-[475px] lg:h-[520px] 2xl:h-[565px]">
      {/* Dual-theme ambient halo cast onto giant BASEER letters behind keyboard */}
      <div
        aria-hidden="true"
        className="hero-ambient-halo pointer-events-none absolute top-1/2 left-1/2 h-[350px] w-[580px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[92px]"
        style={{ background: 'var(--centerpiece-halo)' }}
      />

      <div
        ref={mountRef}
        data-cursor="TYPE"
        className="relative z-10 h-[250px] w-full sm:h-full"
        aria-label="Interactive 3D halftone mechanical keyboard with coiled aviator cable"
      >
        {useFallback && <LiteKeyboardFallback />}
      </div>

      <HeroCLI
        rotateX={termRotateX}
        rotateY={termRotateY}
        translateX={termTranslateX}
        translateY={termTranslateY}
      />
    </div>
  )
}
