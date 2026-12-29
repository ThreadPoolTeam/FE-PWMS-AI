import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import '@/shared/i18n'
import { LotCard } from './lot-card'

const lot = {
  code: '084',
  goods: 'Thép cuộn',
  kind: 'steel' as const,
  width: 4,
  depth: 3,
  tiers: 2,
  arrives: '2026-12-18T00:00:00+07:00',
  leaves: '2027-01-02T00:00:00+07:00',
  place: 'A.01.01',
  packages: 24,
  owner: 'Công ty A',
  tons: 36.4,
}

it('shows the details and how long the lot still stays', () => {
  render(<LotCard lot={lot} state="stored" day="2026-12-29T12:00:00+07:00" />)

  expect(screen.getByText('Còn 4 ngày')).toBeInTheDocument()
  expect(screen.getByText('48 m²')).toBeInTheDocument()
  expect(screen.getByText('36,4 tấn')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: '4 nhân 3 ô, 2 tầng' })).toBeInTheDocument()
})

it.each([
  ['overdue', '2027-01-05T00:00:00+07:00', 'Quá 3 ngày'],
  ['reserved', '2026-12-16T00:00:00+07:00', 'Đến sau 2 ngày'],
  ['reserved', '2026-12-18T09:00:00+07:00', 'Đến hôm nay'],
] as const)('explains the stay of a lot that is %s on %s', (state, day, text) => {
  render(<LotCard lot={lot} state={state} day={day} />)

  expect(screen.getByText(text)).toBeInTheDocument()
})
