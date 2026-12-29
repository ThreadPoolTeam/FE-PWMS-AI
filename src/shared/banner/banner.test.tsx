import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import '@/shared/i18n'
import { Banner, type BannerProps } from './banner'
import { BannerStack } from './banner-stack'

const lost: BannerProps = {
  kind: 'error',
  icon: 'disconnect',
  title: 'Mất kết nối',
  description: 'Đang xem số liệu đã lưu',
  onClose: () => {},
}

it('turns into the solved message after the action, then closes', async () => {
  const onClose = vi.fn<() => void>()
  const run = () => Promise.resolve({ title: 'Đã kết nối lại', description: 'Số liệu đã mới' })
  render(<Banner {...lost} onClose={onClose} action={{ label: 'Kết nối lại', run }} />)

  await userEvent.click(screen.getByRole('button', { name: 'Kết nối lại' }))
  expect(await screen.findByText('Đã kết nối lại')).toBeInTheDocument()
  expect(screen.queryByText('Mất kết nối')).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Đóng dải báo' }))
  await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
})

it('keeps the other banners behind the first until opened', async () => {
  const banners = [
    { ...lost, id: 'offline' },
    { ...lost, id: 'maintenance', kind: 'warning' as const, title: 'Bảo trì tối nay' },
  ]
  render(<BannerStack banners={banners} />)
  const second = screen.getByText('Bảo trì tối nay').closest('li')
  expect(second).toHaveAttribute('inert')

  await userEvent.click(screen.getByRole('button', { name: 'Còn 1 tin nữa' }))
  expect(second).not.toHaveAttribute('inert')
  expect(screen.getByRole('button', { name: 'Thu gọn' })).toBeInTheDocument()
})
