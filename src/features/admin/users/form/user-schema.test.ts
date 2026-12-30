import { expect, it } from 'vitest'
import { userSchema } from './user-schema'

const good = {
  fullName: 'Trần Nam',
  employeeCode: 'NV001',
  department: 'Kho',
  email: 'nam.tran@congty.vn',
  phoneNumber: '',
  roleIds: ['role-1'],
  isActive: true,
  reason: '',
}

const wrongFields = (values: object, email?: string) =>
  userSchema(email)
    .safeParse({ ...good, ...values })
    .error?.issues.map(({ path }) => path[0]) ?? []

it('accepts a complete new account', () => {
  expect(wrongFields({})).toEqual([])
  expect(wrongFields({ phoneNumber: '0912 345 678' })).toEqual([])
  expect(wrongFields({ phoneNumber: '+84 912-345-678' })).toEqual([])
})

it.each([
  ['fullName', '  '],
  ['employeeCode', 'NV 01'],
  ['email', 'nam@congty'],
  ['phoneNumber', '912345678'],
  ['roleIds', []],
])('refuses a wrong %s', (field, value) => {
  expect(wrongFields({ [field]: value })).toEqual([field])
})

it('asks for a reason only when the email changes', () => {
  const editing = { roleIds: [] }

  expect(wrongFields(editing, 'NAM.TRAN@congty.vn')).toEqual([])
  expect(wrongFields(editing, 'nam.cu@congty.vn')).toEqual(['reason'])
  expect(wrongFields({ ...editing, reason: 'Email cũ đã khóa' }, 'nam.cu@congty.vn')).toEqual([])
})
