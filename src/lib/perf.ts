/**
 * Device capability & GPU tier detection so WebGL, liquid water ripples, and scroll choreography
 * stay silky smooth across MacBooks, budget laptops, desktops, phones, and in-app WebViews.
 *
 * Tiers:
 *   0 — Full desktop (fine pointer, 8+ cores, >= 8GB RAM): Full 3D keyboard + HD water ripples + Lenis
 *   1 — Balanced laptops (4–6 cores / <= 4GB RAM): Scaled DPR 3D keyboard + lighter water grid + Lenis
 *   2 — Low-power fallback: Lightweight keyboard or static fallback, no water sim
 *   3 — Pure touch / Compact mobile / Save-data / Reduced motion / Software WebGL: Native scroll + minimal GPU
 */

export type PerfLevel = 'high' | 'medium' | 'low'

export const FINE_POINTER_QUERY = '(any-pointer: fine)'
export const TOUCH_ONLY_QUERY = '(any-pointer: coarse) and (not (any-pointer: fine))'
export const COMPACT_VP_QUERY = '(max-width: 767px)'
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const INAPP_UA_RE = /instagram|fban|fbav|line\/|micromessenger|tiktok|snapchat|twitter/i
const MOBILE_UA_RE = /iphone|ipad|ipod|android/i
const SOFTWARE_RENDERER_RE =
  /swiftshader|llvmpipe|softpipe|software|microsoft basic render|mesa offscreen|angle.*warp/i

export interface DeviceProfile {
  initialTier: 0 | 1 | 2 | 3
  lowPower: boolean
  softwareRenderer: boolean
  dprCap: number
  mobileHeroOnly: boolean
}

export function hasFinePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(FINE_POINTER_QUERY).matches
}

export function isTouchOnly(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(TOUCH_ONLY_QUERY).matches
}

export function isCompactViewport(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(COMPACT_VP_QUERY).matches
}

export function isInAppWebView(): boolean {
  if (typeof navigator === 'undefined') return false
  if (typeof document !== 'undefined' && document.documentElement.dataset.webview) return true
  return INAPP_UA_RE.test(navigator.userAgent || '')
}

export function isSoftwareWebGL(gl: WebGL2RenderingContext | WebGLRenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    if (!ext) return false
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '')
    return SOFTWARE_RENDERER_RE.test(renderer)
  } catch {
    return false
  }
}

export function detectDeviceProfile(opts: {
  touchOnly?: boolean
  touch?: boolean
  reducedMotion: boolean
  mobileViewport?: boolean
}): DeviceProfile {
  if (opts.reducedMotion) {
    return {
      initialTier: 3,
      lowPower: true,
      softwareRenderer: false,
      dprCap: 1,
      mobileHeroOnly: false,
    }
  }

  if (typeof navigator === 'undefined') {
    return {
      initialTier: 0,
      lowPower: false,
      softwareRenderer: false,
      dprCap: 1.5,
      mobileHeroOnly: false,
    }
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string }
  }

  const ua = nav.userAgent || ''
  const pureTouch = opts.touchOnly ?? opts.touch ?? false
  const isInApp =
    INAPP_UA_RE.test(ua) ||
    (typeof document !== 'undefined' && Boolean(document.documentElement.dataset.webview))
  const isMobileUA = MOBILE_UA_RE.test(ua)
  const isMobileLike = pureTouch || Boolean(opts.mobileViewport) || isMobileUA || isInApp
  const cores = nav.hardwareConcurrency || 4
  const mem = nav.deviceMemory
  const saveData = Boolean(nav.connection?.saveData)

  if (isInApp || saveData || cores <= 2 || (mem !== undefined && mem <= 2)) {
    return {
      initialTier: 3,
      lowPower: true,
      softwareRenderer: false,
      dprCap: 1,
      mobileHeroOnly: isMobileLike,
    }
  }

  if (isMobileLike) {
    return {
      initialTier: 1,
      lowPower: true,
      softwareRenderer: false,
      dprCap: 1,
      mobileHeroOnly: true,
    }
  }

  if (cores <= 6 || (mem !== undefined && mem <= 4)) {
    return {
      initialTier: 1,
      lowPower: true,
      softwareRenderer: false,
      dprCap: 1.25,
      mobileHeroOnly: false,
    }
  }

  return {
    initialTier: 0,
    lowPower: false,
    softwareRenderer: false,
    dprCap: 1.5,
    mobileHeroOnly: false,
  }
}

export function applyPerfAttribute(tier: number): void {
  if (typeof document === 'undefined') return
  const level: PerfLevel = tier >= 2 ? 'low' : tier === 1 ? 'medium' : 'high'
  document.documentElement.dataset.perf = level
}
