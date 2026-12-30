/** Distance from the top of the page. Ignores transforms, so moving elements measure correctly. */
export function pageTop(element: HTMLElement) {
  let top = 0
  let current: Element | null = element
  while (current instanceof HTMLElement) {
    top += current.offsetTop
    current = current.offsetParent
  }
  return top
}

/** Skips unchanged values, because even an identical write costs a style recalculation. */
export function styleWriter(element: HTMLElement) {
  const last: Record<string, string> = {}
  const write = (name: 'transform' | 'opacity' | 'visibility', value: string) => {
    if (last[name] === value) return
    last[name] = value
    element.style[name] = value
  }

  return {
    transform: (value: string) => write('transform', value),
    opacity: (value: number) => write('opacity', value.toFixed(2)),
    visible: (value: boolean) => write('visibility', value ? 'visible' : 'hidden'),
  }
}

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Same width as the single-column breakpoint in the CSS files. */
export const NARROW = 820
