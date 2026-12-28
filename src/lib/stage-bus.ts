/**
 * Zero-React-state coordination bus connecting:
 *  - Preloader completion handshake (triggers Hero CLI auto-whoami cleanly)
 *  - Sticky Hero 3D Halftone Keyboard (pauses immediately when heroCovered === true!)
 *  - WorkSheetMotion (Section 2 rising tilted over sticky Hero + dock handoff to horizontal pin)
 *  - Lenis scroll velocity (feeds subtle velocity skew on Work rail & kinetic WorkTape)
 */

export interface WorkCurtainState {
  progress: number
  ty: number
  rotDeg: number
  scale: number
  heroScale: number
  heroScrim: number
  heroCovered: boolean
}

export interface WorkSheetHandle {
  track: HTMLElement
  sheet: HTMLElement
}

export const workCurtainState: WorkCurtainState = {
  progress: 0,
  ty: 0,
  rotDeg: 0,
  scale: 1,
  heroScale: 1,
  heroScrim: 0,
  heroCovered: false,
}

let workHandle: WorkSheetHandle | null = null
let lenisVelocity = 0
let preloaderDone = false

const workListeners = new Set<(h: WorkSheetHandle | null) => void>()
const scrollListeners = new Set<() => void>()
const preloaderWaiters = new Set<() => void>()

export const stageBus = {
  get work(): WorkSheetHandle | null {
    return workHandle
  },

  get scrollVelocity(): number {
    return lenisVelocity
  },

  setScrollVelocity(v: number) {
    lenisVelocity = v
  },

  setWork(h: WorkSheetHandle | null) {
    workHandle = h
    workListeners.forEach((fn) => fn(h))
  },

  onWork(fn: (h: WorkSheetHandle | null) => void) {
    workListeners.add(fn)
    if (workHandle) fn(workHandle)
    return () => {
      workListeners.delete(fn)
    }
  },

  notifyPreloaderDone() {
    preloaderDone = true
    preloaderWaiters.forEach((fn) => fn())
    preloaderWaiters.clear()
    window.dispatchEvent(new CustomEvent('portfolio:ready'))
  },

  resetPreloaderDone() {
    preloaderDone = false
  },

  whenPreloaderDone(timeoutMs: number): Promise<void> {
    if (preloaderDone) return Promise.resolve()
    return new Promise((resolve) => {
      const done = () => {
        window.clearTimeout(timer)
        preloaderWaiters.delete(done)
        resolve()
      }
      const timer = window.setTimeout(done, timeoutMs)
      preloaderWaiters.add(done)
    })
  },

  onScroll(fn: () => void) {
    scrollListeners.add(fn)
    return () => {
      scrollListeners.delete(fn)
    }
  },

  notifyScroll() {
    scrollListeners.forEach((fn) => fn())
  },
}
