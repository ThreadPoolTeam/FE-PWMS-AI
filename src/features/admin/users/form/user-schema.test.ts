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

const messages = (values: object) =>
  userSchema()
    .safeParse({ ...good, ...values })
    .error?.issues.map(({ message }) => message) ?? []

it('accepts a complete new account', () => {
  expect(wrongFields({})).toEqual([])
  expect(wrongFields({ phoneNumber: '+84912345678' })).toEqual([])
  expect(wrongFields({ phoneNumber: '+819012345678' })).toEqual([])
})

it.each([
  ['fullName', 'Nguyễn Văn An'],
  ['fullName', 'Đặng Thị Ánh-Hồng'],
  ['fullName', "O'Brien"],
  ['fullName', 'O\u2019Brien'],
  ['fullName', 'Lê V. Bình'],
  ['fullName', 'Ünal Yılmaz'],
  ['fullName', '山田 太郎'],
  ['fullName', '𠮷野 家'],
  ['fullName', 'Nguye\u0302\u0303n An'],
  ['department', 'Kho CFS 1'],
  ['department', 'Kế toán & Tài chính'],
  ['department', 'Vận hành/Khai thác (ca 2)'],
  ['employeeCode', 'NV001'],
  ['employeeCode', 'nv.an'],
  ['employeeCode', 'CFS-01_A'],
  ['employeeCode', '7'],
  ['email', 'an+kho@cang.com.vn'],
])('accepts %s %s', (field, value) => {
  expect(wrongFields({ [field]: value })).toEqual([])
})

it.each([
  ['fullName', '  '],
  ['fullName', '12345'],
  ['fullName', '@@@###'],
  ['fullName', 'A'],
  ['fullName', '-An'],
  ['fullName', 'An123'],
  ['fullName', 'Nguyễn 😀'],
  ['fullName', 'An\u200bBình'],
  ['fullName', 'Nguyễn\tAn'],
  ['fullName', '<b>An</b>'],
  ['department', '12345'],
  ['department', '@@@'],
  ['department', '---'],
  ['department', 'Kho#1'],
  ['employeeCode', '.'],
  ['employeeCode', '-NV'],
  ['employeeCode', 'NV01.'],
  ['employeeCode', 'NV 01'],
  ['employeeCode', 'NVĐ01'],
  ['email', 'nam@congty'],
  ['email', '.a..b@c.vn'],
  ['email', 'an..b@cang.vn'],
  ['email', 'an nguyen@cang.vn'],
  ['phoneNumber', '+84 0000000000'],
  ['phoneNumber', '+84 0123456789'],
  ['phoneNumber', '+84 1900 1234'],
  ['phoneNumber', '+1 123'],
  ['roleIds', []],
])('refuses %s %s', (field, value) => {
  expect(wrongFields({ [field]: value })).toEqual([field])
})

it('tells empty, too long and malformed apart', () => {
  expect(messages({ fullName: '' })).toEqual(['admin.users.errors.fullNameEmpty'])
  expect(messages({ fullName: 'a'.repeat(151) })).toEqual(['admin.users.errors.fullNameLong'])
  expect(messages({ fullName: 'A' })).toEqual(['admin.users.errors.fullName'])
  expect(messages({ employeeCode: 'N'.repeat(33) })).toEqual([
    'admin.users.errors.employeeCodeLong',
  ])
  expect(messages({ department: ' ' })).toEqual(['admin.users.errors.departmentEmpty'])
  expect(messages({ email: '' })).toEqual(['admin.users.errors.emailEmpty'])
})

it('counts a name after its extra spaces are removed, as the server does', () => {
  expect(wrongFields({ fullName: `An ${' '.repeat(10)}${'a'.repeat(146)}` })).toEqual([])
})

it('asks for a reason only when the email changes', () => {
  const editing = { roleIds: [] }

  expect(wrongFields(editing, 'NAM.TRAN@congty.vn')).toEqual([])
  expect(wrongFields(editing, 'nam.cu@congty.vn')).toEqual(['reason'])
  expect(wrongFields({ ...editing, reason: 'Email cũ đã khóa' }, 'nam.cu@congty.vn')).toEqual([])
})
