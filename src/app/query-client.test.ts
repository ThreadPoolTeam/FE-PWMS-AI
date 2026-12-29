import { onlineManager } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/http'
import { createQueryClient, shouldRetry } from './query-client'

afterEach(() => onlineManager.setOnline(true))

it('retries server and network errors, but not client errors', () => {
  expect(shouldRetry(0, new ApiError(503, {}))).toBe(true)
  expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true)
  expect(shouldRetry(2, new ApiError(503, {}))).toBe(false)
  expect(shouldRetry(0, new ApiError(403, {}))).toBe(false)
})

it('fails a write at once without a network and never sends it later', async () => {
  onlineManager.setOnline(false)
  const send = vi.fn<() => Promise<void>>().mockRejectedValue(new TypeError('Failed to fetch'))
  const client = createQueryClient()
  client.mount()
  const write = client.getMutationCache().build(client, { mutationFn: send })

  await expect(write.execute(undefined)).rejects.toThrow('Failed to fetch')
  onlineManager.setOnline(true)
  await client.resumePausedMutations()
  expect(send).toHaveBeenCalledTimes(1)
  client.unmount()
})
