import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import '@/shared/i18n'
import { ReasonDialog } from './reason-dialog'

it('closes on Escape only while nothing is written', async () => {
  const onClose = vi.fn<() => void>()
  render(
    <ReasonDialog
      open
      title="Ngưng tài khoản"
      confirm="Ngưng"
      reasons="admin.users.rolesReasons"
      pending={false}
      onSubmit={vi.fn<() => void>()}
      onClose={onClose}
    />,
  )
  const details = await screen.findByRole('textbox', { name: 'Mô tả' })
  await userEvent.type(details, 'Đang gõ dở')
  await userEvent.keyboard('{Escape}')
  expect(onClose).not.toHaveBeenCalled()

  await userEvent.clear(details)
  await userEvent.keyboard('{Escape}')
  expect(onClose).toHaveBeenCalledOnce()
})
