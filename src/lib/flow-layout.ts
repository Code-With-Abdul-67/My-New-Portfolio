/**
 * Computes sticky-invariant document flow Y coordinates inside `[data-hero-work-stack]`
 * and broadcasts rAF-coalesced scroll & ResizeObserver layout updates with zero React overhead
 * and zero `getBoundingClientRect()` calls during scroll ticks.
 */

const scrollListeners = new Set<() => void>()
const layoutListeners = new Set<() => void>()

export function subscribeFlowScroll(fn: () => void): () => void {
  scrollListeners.add(fn)
  return () => {
    scrollListeners.delete(fn)
  }
}

export function emitFlowScroll(): void {
  scrollListeners.forEach((fn) => fn())
}

export function subscribeFlowLayout(fn: () => void): () => void {
  layoutListeners.add(fn)
  return () => {
    layoutListeners.delete(fn)
  }
}

export function emitFlowLayout(): void {
  layoutListeners.forEach((fn) => fn())
}

/**
 * Computes an element's true un-sticky document Y coordinate by measuring the
 * non-sticky `[data-hero-work-stack]` container and summing preceding sibling
 * box heights (`offsetHeight`), which remain invariant under `position: sticky`
 * pinning and child `transform` animations.
 */
export function getFlowTop(el: HTMLElement): number {
  const stack = el.closest<HTMLElement>('[data-hero-work-stack]')
  if (!stack) return el.getBoundingClientRect().top + window.scrollY

  let y = stack.getBoundingClientRect().top + window.scrollY
  const children = stack.children
  for (let i = 0; i < children.length; i++) {
    const child = children[i] as HTMLElement
    if (child === el) return y
    if (child.contains(el)) {
      let inner = 0
      let cur: HTMLElement | null = el
      let reachedChild = false
      while (cur && cur !== child && cur !== stack) {
        inner += cur.offsetTop
        const parent = cur.offsetParent as HTMLElement | null
        if (parent === child) {
          reachedChild = true
          break
        }
        if (!parent || !child.contains(parent)) break
        cur = parent
      }
      if (reachedChild) return y + inner
      return y + (el.getBoundingClientRect().top - child.getBoundingClientRect().top)
    }
    y += child.offsetHeight
  }
  return y
}

/** Subscribes to layout changes on `[data-hero-work-stack]` and its direct sections. */
export function observeFlowLayout(el: HTMLElement, onLayout: () => void): () => void {
  const stack = el.closest<HTMLElement>('[data-hero-work-stack]')
  const ro = new ResizeObserver(onLayout)
  if (stack) {
    ro.observe(stack)
    const children = stack.children
    for (let i = 0; i < children.length; i++) {
      ro.observe(children[i])
    }
  } else {
    ro.observe(el)
  }
  const unsub = subscribeFlowLayout(onLayout)
  window.addEventListener('resize', onLayout, { passive: true })
  return () => {
    ro.disconnect()
    unsub()
    window.removeEventListener('resize', onLayout)
  }
}
