import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, Checkbox, Switch } from 'antd'
import { expect, it } from 'vitest'
import '@/shared/i18n'
import { soundForPress } from './control-sounds'
import { SoundButton } from './sound-button'

it('remembers the choice to turn sound off', async () => {
  render(<SoundButton />)

  await userEvent.click(screen.getByRole('button', { name: 'Tắt âm thanh' }))
  expect(localStorage.getItem('pwms-sound')).toBe('0')

  await userEvent.click(screen.getByRole('button', { name: 'Bật âm thanh' }))
  expect(localStorage.getItem('pwms-sound')).toBe('1')
})

it('picks a sound by control and stays silent on disabled ones', () => {
  render(
    <>
      <Button>Lưu</Button>
      <Button disabled>Khóa</Button>
      <Switch defaultChecked />
      <Checkbox>Đã kiểm</Checkbox>
      <p>Chữ thường</p>
    </>,
  )

  expect(soundForPress(screen.getByText('Lưu'))).toBe('tap')
  expect(soundForPress(screen.getByText('Khóa'))).toBeUndefined()
  expect(soundForPress(screen.getByRole('switch'))).toBe('switchOff')
  expect(soundForPress(screen.getByText('Chữ thường'))).toBeUndefined()
  // Checkboxes sound when they change, not when pressed.
  expect(soundForPress(screen.getByRole('checkbox'))).toBeUndefined()
})
