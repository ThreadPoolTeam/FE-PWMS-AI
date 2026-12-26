import { expect, it } from 'vitest'
import { ApiError } from '@/shared/http'
import { shouldRetry } from './query-client'

it('retries server and network errors, but not client errors', () => {
  expect(shouldRetry(0, new ApiError(503, {}))).toBe(true)
  expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true)
  expect(shouldRetry(2, new ApiError(503, {}))).toBe(false)
  expect(shouldRetry(0, new ApiError(403, {}))).toBe(false)
})
