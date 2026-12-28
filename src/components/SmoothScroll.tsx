import { useEffect, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { emitFlowScroll, getFlowTop } from '@/lib/flow-layout'
import {
  COMPACT_VP_QUERY,
  detectDeviceProfile,
  isInAppWebView,
  REDUCED_MOTION_QUERY,
  TOUCH_ONLY_QUERY,
} from '@/lib/perf'
import { stageBus } from '@/lib/stage-bus'

gsap.registerPlugin(ScrollTrigger)

function resolveAnchorDestination(hash: string): number | null {
  if (hash === '#hero' || hash === '#top') return 0
  const targetEl = document.querySelector<HTMLElement>(hash)
  if (!targetEl) return null
  return targetEl.closest('[data-hero-work-stack]')
    ? getFlowTop(targetEl)
    : targetEl.getBoundingClientRect().top + window.scrollY
}

/**
 * Adaptive whole-site Lenis smooth scrolling locked to `gsap.ticker` + `ScrollTrigger.update`:
 *  - High-tier Desktop (Tier 0): velvety Lenis (`lerp: 0.068`, `wheelMultiplier: 0.9`).
 *  - Balanced / Low-End PCs (Tier 1 & 2, plus non-touch desktop Tier 3): crisp, low-overhead Lenis
 *    (`lerp: 0.11`, `wheelMultiplier: 0.96`) so it settles in fewer GPU frames with minimal CPU cost.
 *  - Pure-Touch Mobile, Reduced Motion & In-App WebViews: native hardware scroll + rAF-coalesced events.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mqReduced = window.matchMedia(REDUCED_MOTION_QUERY)
    const mqTouchOnly = window.matchMedia(TOUCH_ONLY_QUERY)
    const mqMobile = window.matchMedia(COMPACT_VP_QUERY)
    const inApp = isInAppWebView()

    const profile = detectDeviceProfile({
      touchOnly: mqTouchOnly.matches,
      reducedMotion: mqReduced.matches,
      mobileViewport: mqMobile.matches,
    })

    const useNativeScroll =
      mqReduced.matches || mqTouchOnly.matches || mqMobile.matches || inApp

    if (useNativeScroll) {
      let nativeRaf = 0
      const onNativeScroll = () => {
        if (nativeRaf) return
        nativeRaf = window.requestAnimationFrame(() => {
          nativeRaf = 0
          emitFlowScroll()
        })
      }
      window.addEventListener('scroll', onNativeScroll, { passive: true })
      const handleHashClick = (e: MouseEvent) => {
        if (e.defaultPrevented) return
        const target = (e.target as HTMLElement).closest('a')
        if (target && target.hash && target.hash.startsWith('#')) {
          const dest = resolveAnchorDestination(target.hash)
          if (dest !== null) {
            e.preventDefault()
            window.scrollTo({ top: dest, behavior: mqReduced.matches ? 'auto' : 'smooth' })
          }
        }
      }
      document.addEventListener('click', handleHashClick)
      return () => {
        if (nativeRaf) window.cancelAnimationFrame(nativeRaf)
        window.removeEventListener('scroll', onNativeScroll)
        document.removeEventListener('click', handleHashClick)
      }
    }

    const isLowPowerPC = window.innerWidth < 1024 || profile.initialTier >= 1

    const lenis = new Lenis({
      lerp: isLowPowerPC ? 0.11 : 0.068,
      smoothWheel: true,
      wheelMultiplier: isLowPowerPC ? 0.96 : 0.9,
      touchMultiplier: 1.4,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      syncTouch: false,
      autoRaf: false,
    })

    if (document.documentElement.dataset.loading === 'true') {
      lenis.stop()
    }

    const onLenisScroll = ({ velocity }: { velocity: number }) => {
      stageBus.setScrollVelocity(velocity)
      ScrollTrigger.update()
      emitFlowScroll()
    }
    lenis.on('scroll', onLenisScroll)

    let cancelled = false
    void stageBus.whenPreloaderDone(4500).then(() => {
      if (cancelled) return
      lenis.start()
      lenis.resize()
      ScrollTrigger.refresh()
    })

    let prevTickMs = 0
    let lenisClockMs = 0
    const onTick = (time: number) => {
      if (document.hidden || document.documentElement.dataset.loading === 'true') {
        prevTickMs = 0
        return
      }
      const nowMs = time * 1000
      if (prevTickMs === 0) {
        prevTickMs = nowMs
      } else {
        const dtMs = Math.min(50, Math.max(0, nowMs - prevTickMs))
        prevTickMs = nowMs
        lenisClockMs += dtMs
      }
      lenis.raf(lenisClockMs)
      if (!lenis.isScrolling && Math.abs(lenis.velocity) <= 0.01 && stageBus.scrollVelocity !== 0) {
        stageBus.setScrollVelocity(0)
      }
    }

    gsap.ticker.lagSmoothing(0)
    gsap.ticker.add(onTick)

    const onNativeScroll = () => {
      if (!lenis.isScrolling) {
        emitFlowScroll()
      }
    }
    window.addEventListener('scroll', onNativeScroll, { passive: true })

    ;(window as unknown as { lenis?: Lenis }).lenis = lenis

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return
      const target = (e.target as HTMLElement).closest('a')
      if (target && target.hash && target.hash.startsWith('#')) {
        const dest = resolveAnchorDestination(target.hash)
        if (dest !== null) {
          e.preventDefault()
          lenis.scrollTo(dest, {
            duration: isLowPowerPC ? 1.05 : 1.3,
            easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
          })
        }
      }
    }

    document.addEventListener('click', handleClick)

    return () => {
      cancelled = true
      gsap.ticker.remove(onTick)
      gsap.ticker.lagSmoothing(500, 33)
      document.removeEventListener('click', handleClick)
      window.removeEventListener('scroll', onNativeScroll)
      lenis.off('scroll', onLenisScroll)
      stageBus.setScrollVelocity(0)
      delete (window as unknown as { lenis?: Lenis }).lenis
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
