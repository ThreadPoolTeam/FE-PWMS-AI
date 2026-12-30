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

it('scrolls one area when it is given one', () => {
  const box = document.createElement('div')
  vi.spyOn(box, 'clientHeight', 'get').mockReturnValue(400)
  vi.spyOn(box, 'scrollHeight', 'get').mockReturnValue(1600)
  const scrollTo = vi.fn<(x: number, y: number) => void>()
  Object.assign(box, { scrollTo })
  const track = render(<PageScrollbar area={{ current: box }} />).container
    .firstElementChild as HTMLElement
  track.setPointerCapture = () => {}
  const thumb = track.firstElementChild as HTMLElement
  expect(thumb.style.height).toBe('100px')
  // The area starts below the header of the app.
  track.getBoundingClientRect = () => new DOMRect(0, 60, 18, 400)
  thumb.getBoundingClientRect = () => new DOMRect(0, 60, 18, 100)

  fireEvent.pointerDown(track, { button: 0, clientY: 70 })
  fireEvent.pointerMove(track, { clientY: 220 })
  expect(scrollTo).toHaveBeenLastCalledWith(0, 600)
  expect(window.scrollTo).not.toHaveBeenCalled()
})
