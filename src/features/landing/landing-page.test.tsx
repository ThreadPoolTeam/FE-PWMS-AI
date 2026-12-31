import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, it, vi } from 'vitest'
import '@/shared/i18n'
import { LandingPage } from './landing-page'

const scrollTo = vi.fn<(x: number, y: number) => void>()

beforeEach(() => {
  // A footer link leaves its #hash on the shared jsdom URL; start each test without it.
  window.history.replaceState(null, '', '/')
  scrollTo.mockClear()
  vi.stubGlobal('scrollTo', scrollTo)
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  )

it('introduces the product and links to the login page', () => {
  renderPage()

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quản lý kho cho cảng biển')
  for (const link of screen.getAllByRole('link', { name: 'Đăng nhập' })) {
    expect(link).toHaveAttribute('href', '/login')
  }
  expect(document.title).toBe('2TY, phần mềm quản lý kho cho cảng biển')
})

it('has a target on the page for every link in the header and the footer', () => {
  const { container } = renderPage()

  const links = [...container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
  expect(links.length).toBeGreaterThan(8)
  for (const link of links) {
    expect(document.getElementById(link.hash.slice(1))).toBeInTheDocument()
  }
})

it('opens the matching answer from the footer and moves focus to it', async () => {
  renderPage()
  const footer = within(screen.getByRole('contentinfo'))

  await userEvent.click(footer.getByRole('link', { name: 'Cách có tài khoản' }))

  const answer = document.getElementById('faq-account')
  expect(answer).toHaveAttribute('open')
  expect(answer).toHaveFocus()
})

it('offers the support address to people without an account', () => {
  const { container } = renderPage()

  for (const place of ['#faq-account', 'section:last-of-type']) {
    const mail = container.querySelector(`${place} a[href="mailto:pwms.ai.system@gmail.com"]`)
    expect(mail).toHaveTextContent('pwms.ai.system@gmail.com')
  }
})

it('gives the real support address in the footer as a mail link', () => {
  renderPage()
  const footer = within(screen.getByRole('contentinfo'))

  const mail = footer.getByRole('link', { name: 'pwms.ai.system@gmail.com' })
  expect(mail).toHaveAttribute('href', 'mailto:pwms.ai.system@gmail.com')
  expect(footer.getByText('Địa chỉ: Cảng Quốc tế Nam Vân Phong, Khánh Hòa')).toBeInTheDocument()
  expect(footer.getByText('Điện thoại: 0123 456 789')).toBeInTheDocument()
  expect(footer.queryByText(/example\.com|Đà Nẵng/)).toBeNull()
})
