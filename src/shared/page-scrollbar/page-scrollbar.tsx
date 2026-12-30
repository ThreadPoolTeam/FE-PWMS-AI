import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import styles from './page-scrollbar.module.css'

const MIN_THUMB = 56

/**
 * Replaces the scrollbar of the browser. It stays hidden until the mouse comes to the right edge.
 * Wheel, keyboard and touch scrolling do not depend on it.
 *
 * Without `area` it moves the whole page. With one, place it beside that element, in a box that is
 * exactly as tall, and give the element a single child so that growing content is noticed.
 */
export function PageScrollbar({ area }: { area?: RefObject<HTMLElement | null> }) {
  const track = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)
  /** Distance from the top of the thumb to the pointer while dragging. */
  const grip = useRef<number | null>(null)
  /** How far the page and the thumb can move. Measured only when a size changes. */
  const range = useRef({ page: 0, thumb: 0 })

  useEffect(() => {
    const box = area?.current
    const place = () => {
      const { page, thumb: room } = range.current
      const top = page ? ((box ? box.scrollTop : window.scrollY) / page) * room : 0
      if (thumb.current) thumb.current.style.transform = `translateY(${top}px)`
    }
    const measure = () => {
      if (!track.current || !thumb.current) return
      const view = box ? box.clientHeight : window.innerHeight
      const full = (box ?? document.documentElement).scrollHeight
      const height = Math.max(MIN_THUMB, (view / full) * view)
      range.current = { page: full - view, thumb: view - height }
      track.current.hidden = full <= view
      thumb.current.style.height = `${height}px`
      place()
    }

    const sizes = new ResizeObserver(measure)
    // The box around the pages. Ant Design keeps the body itself at one screen tall.
    const watched = box ? [box, box.firstElementChild] : [track.current?.parentElement]
    for (const element of watched) if (element) sizes.observe(element)
    const scroller = box ?? window
    window.addEventListener('resize', measure)
    scroller.addEventListener('scroll', place, { passive: true })
    measure()
    return () => {
      sizes.disconnect()
      window.removeEventListener('resize', measure)
      scroller.removeEventListener('scroll', place)
    }
  }, [area])

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (grip.current === null || range.current.thumb <= 0) return
    const top = event.clientY - event.currentTarget.getBoundingClientRect().top - grip.current
    const target = (top / range.current.thumb) * range.current.page
    const scroller = area?.current ?? window
    scroller.scrollTo(0, target)
  }

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !thumb.current) return
    // Keeps the focus where it is and does not select text while dragging.
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.dataset.dragging = ''
    const { top, bottom, height } = thumb.current.getBoundingClientRect()
    const onThumb = event.clientY >= top && event.clientY <= bottom
    // A press beside the thumb brings its middle to the pointer.
    grip.current = onThumb ? event.clientY - top : height / 2
    drag(event)
  }

  const release = (event: PointerEvent<HTMLDivElement>) => {
    grip.current = null
    delete event.currentTarget.dataset.dragging
  }

  return (
    <div
      ref={track}
      className={styles.track}
      data-area={Boolean(area)}
      aria-hidden
      onPointerDown={grab}
      onPointerMove={drag}
      onLostPointerCapture={release}
    >
      <div ref={thumb} className={styles.thumb} />
    </div>
  )
}
