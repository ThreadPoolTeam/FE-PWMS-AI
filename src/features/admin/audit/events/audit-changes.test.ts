import { expect, it } from 'vitest'
import i18next from 'i18next'
import '@/shared/i18n'
import { auditChanges } from './audit-changes'

const roles = new Map([
  ['1', 'Nhân viên kho'],
  ['2', 'Trưởng ca'],
])
const changes = (before: unknown, after: unknown) => auditChanges(before, after, roles, i18next.t)

it('shows only what changed, in words', () => {
  const before = { version: 1, fullName: 'Trần Nam', isActive: true }

  expect(changes(before, { user: { version: 2, fullName: 'Trần Nam', isActive: false } })).toEqual([
    { label: 'Đang hoạt động', before: 'Có', after: 'Không' },
  ])
})

it('shows role names instead of ids', () => {
  const after = { user: {}, change: { beforeRoleIds: ['1'], afterRoleIds: ['1', '2'] } }

  expect(changes({}, after)).toEqual([
    { label: 'Vai trò', before: 'Nhân viên kho', after: 'Nhân viên kho, Trưởng ca' },
  ])
})

it('finds settings inside a restored version', () => {
  const after = { restoredVersion: 1, view: { version: 3, value: { lockoutMinutes: 15 } } }

  expect(changes({ version: 2, value: { lockoutMinutes: 30 } }, after)).toEqual([
    { label: 'Số phút khóa', before: '30', after: '15' },
    { label: 'Lấy lại từ bản', before: '', after: '1' },
  ])
})

it('leaves out what has no words, and survives events without details', () => {
  expect(changes({ id: 'a' }, { id: 'b', somethingNew: 'x' })).toEqual([])
  expect(changes(null, null)).toEqual([])
})
