import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

// jsdom has no matchMedia, which Ant Design needs for responsive layout.
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
})

// jsdom has no ResizeObserver, which Ant Design needs for dialogs and long text.
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
