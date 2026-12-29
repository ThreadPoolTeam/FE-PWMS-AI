import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import '@/shared/i18n'
import { ApiError } from '@/shared/http'
import { useToast, type ToastApi } from './toast-context'
import { ToastProvider } from './toast-provider'

let toast: ToastApi

function Capture() {
  const api = useToast()
  return (
    <button type="button" onClick={() => (toast = api)}>
      capture
    </button>
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  render(
    <ToastProvider>
      <Capture />
    </ToastProvider>,
  )
  fireEvent.click(screen.getByText('capture'))
})

afterEach(() => {
  vi.useRealTimers()
})

/** Steps like the countdown does, because React applies updates after each step. */
async function wait(ms: number) {
  for (let passed = 0; passed < ms; passed += 200) {
    await act(() => vi.advanceTimersByTimeAsync(200))
  }
}

it('announces the result and disappears by itself', async () => {
  act(() => toast.success('Lưu phiếu nhập PN-0231', { status: 201 }))

  expect(screen.getByRole('status')).toHaveTextContent('Thao tác thành công')
  expect(screen.getByRole('status')).toHaveTextContent('Lưu phiếu nhập PN-0231')
  expect(screen.getByRole('status')).toHaveTextContent('201')

  await wait(6000)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('shows status, reason and request id of an API error in the dialog', async () => {
  const error = new ApiError(500, { traceId: 'YC-4192' })
  act(() => toast.error('Duyệt phương án', { error, reason: 'Máy chủ chưa trả lời.' }))
  fireEvent.click(within(screen.getByRole('alert')).getByRole('button', { name: 'Xem chi tiết' }))

  const dialog = screen.getByRole('dialog', { name: /Mã 500\. Duyệt phương án/ })
  expect(dialog).toHaveTextContent('Máy chủ chưa trả lời.')
  expect(dialog).toHaveTextContent('YC-4192')

  // Reading the details must not make the toast run out.
  await wait(20_000)
  expect(screen.getByRole('alert')).toBeInTheDocument()
})

it('waits while the pointer is over it', async () => {
  act(() => toast.info('Có bản mới'))
  const region = screen.getByRole('region', { name: 'Thông báo' }).firstElementChild!

  fireEvent.pointerEnter(region)
  await wait(20_000)
  expect(screen.getByRole('status')).toBeInTheDocument()

  fireEvent.pointerLeave(region)
  await wait(6000)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('runs the action once and closes', async () => {
  const run = vi.fn<() => void>()
  act(() => toast.error('Tải tồn kho', { action: { kind: 'retry', run } }))
  fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
  await wait(400)

  expect(run).toHaveBeenCalledOnce()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
