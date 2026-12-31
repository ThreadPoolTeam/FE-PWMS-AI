import { render, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { TurnstileHandle } from './turnstile'

const reset = vi.fn<(id: string) => void>()
let options: Record<string, (token?: string) => void>

/** The key is read when the file loads, so each test loads it again. */
async function show() {
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test-key')
  vi.resetModules()
  const { Turnstile } = await import('./turnstile')
  const ref = createRef<TurnstileHandle>()
  render(<Turnstile ref={ref} />)
  await waitFor(() => expect(document.querySelector('script[src*="turnstile"]')).not.toBeNull())
  return { handle: ref.current!, script: document.querySelector('script[src*="turnstile"]')! }
}

beforeEach(() => {
  reset.mockClear()
  window.turnstile = {
    render: (_, given) => {
      options = given as typeof options
      return 'widget'
    },
    reset,
    remove: () => {},
  }
})
afterEach(() => {
  vi.unstubAllEnvs()
  document.querySelector('script[src*="turnstile"]')?.remove()
})

it('waits for the check, and asks for a new token after each attempt', async () => {
  const { handle, script } = await show()
  const first = handle.token()
  script.dispatchEvent(new Event('load'))
  await waitFor(() => expect(options).toBeDefined())
  options.callback?.('one')
  expect(await first).toBe('one')

  handle.renew()
  expect(reset).toHaveBeenCalledWith('widget')
  const second = handle.token()
  options.callback?.('two')
  expect(await second).toBe('two')
})

it('lets people log in when the check cannot be loaded', async () => {
  const { handle, script } = await show()
  script.dispatchEvent(new Event('error'))
  expect(await handle.token()).toBeUndefined()
})
