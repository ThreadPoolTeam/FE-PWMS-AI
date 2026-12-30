import { expect, it } from 'vitest'
import {
  countOf,
  includesText,
  labelOf,
  toFlag,
  toggled,
  type FilterGroup,
  type FilterValues,
} from './filter-group'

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
    known: [{ value: 'u9', label: 'Lê Thu Hà' }],
  }
  expect(labelOf(group, 'u9')).toBe('Lê Thu Hà')
  expect(labelOf(group, 'u1')).toBeUndefined()
})

it('collects several values per condition and takes them out again', () => {
  let values: FilterValues = {}
  values = toggled(values, 'role', 'r1')
  values = toggled(values, 'role', 'r2')
  values = toggled(values, 'department', 'Kho')
  expect(countOf(values)).toBe(3)
  values = toggled(values, 'role', 'r1')
  expect(values).toEqual({ role: ['r2'], department: ['Kho'] })
})

it('limits nothing when both sides of a condition are chosen', () => {
  expect(toFlag(['yes'], 'yes')).toBe(true)
  expect(toFlag(['no'], 'yes')).toBe(false)
  expect(toFlag(['yes', 'no'], 'yes')).toBeUndefined()
  expect(toFlag(undefined, 'yes')).toBeUndefined()
})
