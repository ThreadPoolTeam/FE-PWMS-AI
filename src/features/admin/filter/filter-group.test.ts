import { expect, it } from 'vitest'
import { includesText, labelOf, type FilterGroup } from './filter-group'

it('finds Vietnamese words typed without marks', () => {
  expect(includesText('Đang bị khóa', 'dang bi kh')).toBe(true)
  expect(includesText('Đang bị khóa', 'KHÓA')).toBe(true)
  expect(includesText('Đang bị khóa', 'ngưng')).toBe(false)
})

it('names a value that the choices do not include', () => {
  const group: FilterGroup = {
    name: 'actor',
    label: 'Người làm',
    icon: null,
    sections: [{ options: [] }],
    current: { value: 'u9', label: 'Lê Thu Hà' },
  }
  expect(labelOf(group, 'u9')).toBe('Lê Thu Hà')
  expect(labelOf(group, 'u1')).toBeUndefined()
})
