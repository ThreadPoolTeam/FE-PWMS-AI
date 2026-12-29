import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import '@/shared/i18n'
import type { MapLot, WarehouseLayout } from './types'
import { WarehouseMap } from './warehouse-map'

const layout: WarehouseLayout = {
  width: 14,
  depth: 9,
  zones: [
    { name: 'Khu A', x: 0, y: 0, width: 6, depth: 9 },
    { name: 'Khu B', x: 8, y: 0, width: 6, depth: 9 },
  ],
  doors: [{ name: 'C1', y: 4 }],
}

const place = { x: 0, y: 0, width: 3, depth: 3, tiers: 2 }
const lots: MapLot[] = [
  { ...place, id: 'a', code: '084', goods: 'Thép cuộn', kind: 'steel', state: 'stored' },
  { ...place, id: 'b', code: '091', goods: 'Gỗ xẻ', kind: 'wood', state: 'locked', x: 8 },
]

beforeEach(() => {
  // jsdom has neither, and without WebGL the map must show the flat plan.
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { load: () => Promise.resolve([]) },
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.spyOn(console, 'error').mockReturnValue()
})

it('lets a keyboard user pick a lot while 3D is shown', () => {
  const onSelect = vi.fn<(id: string) => void>()
  render(<WarehouseMap layout={layout} lots={lots} onSelect={onSelect} />)

  fireEvent.click(screen.getByRole('button', { name: 'Lô 091, Gỗ xẻ, Đang khóa' }))

  expect(onSelect).toHaveBeenCalledExactlyOnceWith('b')
})

it('shows the flat plan with the same lots when 3D cannot run', async () => {
  const onSelect = vi.fn<(id: string) => void>()
  render(<WarehouseMap layout={layout} lots={lots} selectedId="a" onSelect={onSelect} />)

  expect(await screen.findByText('Khu A')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Lô 091, Gỗ xẻ, Đang khóa' }))

  expect(onSelect).toHaveBeenCalledExactlyOnceWith('b')
  expect(screen.getByRole('button', { name: /Lô 084/ })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('C1')).toBeInTheDocument()
})
