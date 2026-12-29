import { expect, it } from 'vitest'
import { passwordRules } from './password-rules'

const missing = (password: string, email?: string) =>
  passwordRules(email)
    .filter((rule) => !rule.met(password))
    .map((rule) => rule.key)

it('asks for ten characters with a letter and a digit', () => {
  expect(missing('')).toEqual(['length', 'mix'])
  expect(missing('abc1')).toEqual(['length'])
  expect(missing('chicochuthoi')).toEqual(['mix'])
  expect(missing('Cang7Song2')).toEqual([])
})

it('refuses the email name, unless it is too short to matter', () => {
  expect(missing('xinchaoNAM.tran1', 'nam.tran@congty.vn')).toEqual(['email'])
  expect(missing('xinchaonam12', 'nam@congty.vn')).toEqual([])
})
