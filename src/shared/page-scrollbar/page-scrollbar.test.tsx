import { fireEvent, render } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { PageScrollbar } from './page-scrollbar'

/** A page four times as tall as the window. */
function renderOn(pageHeight: number) {
  window.innerHeight = 800
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(pageHeight)
  const track = render(<PageScrollbar />).container.firstElementChild as HTMLElement
  track.setPointerCapture = () => {}
  return track
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

it('disappears when the whole page fits', () => {
  expect(renderOn(800).hidden).toBe(true)
})

it('scrolls the page as far as the thumb is dragged', () => {
  const track = renderOn(3200)
  const thumb = track.firstElementChild as HTMLElement
  expect(track.hidden).toBe(false)
  expect(thumb.style.height).toBe('200px')
  thumb.getBoundingClientRect = () => new DOMRect(0, 0, 18, 200)

  fireEvent.pointerDown(track, { button: 0, clientY: 50 })
  fireEvent.pointerMove(track, { clientY: 350 })
  expect(window.scrollTo).toHaveBeenLastCalledWith(0, 1200)

  fireEvent.lostPointerCapture(track)
  fireEvent.pointerMove(track, { clientY: 500 })
  expect(window.scrollTo).toHaveBeenLastCalledWith(0, 1200)
})
