import { describe, expect, it } from 'vitest'
import {
  COUNTRIES,
  displayPhone,
  fromValue,
  isPhone,
  matches,
  rank,
  readTyped,
  toValue,
  typeable,
} from './phone'

describe('phone numbers', () => {
  it.each([
    ['0905123456', 'VN', '+84905123456'],
    [' 0905 123-456 ', 'VN', '+84905123456'],
    ['(0258) 3123 456', 'VN', '+842583123456'],
    ['90 1234 5678', 'JP', '+819012345678'],
    ['090-1234-5678', 'JP', '+819012345678'],
    ['415 555 2671', 'US', '+14155552671'],
  ] as const)('keeps %s in %s as %s', (typed, country, value) => {
    expect(toValue(typed, country)).toBe(value)
    expect(isPhone(value)).toBe(true)
  })

  it.each(['0000000000', '0123456789', '090512345', '09051234567', '1900 1234', '1800 1234'])(
    'refuses %s as a Vietnamese number',
    (typed) => expect(isPhone(toValue(typed, 'VN'))).toBe(false),
  )

  it('leaves an empty field empty', () => {
    expect(toValue('   ', 'VN')).toBe('')
    expect(isPhone('')).toBe(true)
  })

  it('splits a saved number back into the country and the number', () => {
    expect(fromValue('+84905123456')).toEqual({ country: 'VN', typed: '0905 123 456' })
    expect(fromValue('+819012345678')).toEqual({ country: 'JP', typed: '090-1234-5678' })
    expect(fromValue('+84 0000')).toEqual({ country: 'VN', typed: '0000' })
    expect(fromValue(null)).toEqual({ country: 'VN', typed: '' })
  })

  it('drops letters and keeps a + only at the start', () => {
    expect(typeable('SĐT: 0905 123 456')).toBe('0905 123 456')
    expect(typeable('0905+123')).toBe('0905123')
    expect(typeable('😀 0905')).toBe('0905')
  })

  it('picks the country of a pasted number with its own code', () => {
    expect(readTyped('+81 90 1234 5678', 'VN')).toEqual({ country: 'JP', typed: '090-1234-5678' })
    expect(readTyped('0905 123 456', 'JP')).toEqual({ country: 'JP', typed: '0905 123 456' })
    expect(readTyped('1'.repeat(40), 'VN').typed).toHaveLength(20)
  })

  it('shows Vietnamese numbers the local way and others with their code', () => {
    expect(displayPhone('+84905123456')).toBe('0905 123 456')
    expect(displayPhone('+14155552671')).toBe('+1 415 555 2671')
    expect(displayPhone(null)).toBe('')
  })
})

describe('countries', () => {
  it('lists Viet Nam first, then by Vietnamese name', () => {
    expect(COUNTRIES[0]?.code).toBe('VN')
    expect(COUNTRIES.length).toBeGreaterThan(200)
  })

  it.each([
    ['nhat', 'JP'],
    ['Nhật', 'JP'],
    ['jp', 'JP'],
    ['+81', 'JP'],
    ['81', 'JP'],
    ['duc', 'DE'],
  ])('finds %s', (query, code) => {
    expect(
      COUNTRIES.filter((country) => matches(country, query)).map(({ code }) => code),
    ).toContain(code)
  })

  it('puts a country whose name starts with the search first', () => {
    const found = COUNTRIES.filter((country) => matches(country, 'nhat'))
    found.sort((a, b) => rank(a, 'nhat') - rank(b, 'nhat'))
    expect(found[0]?.code).toBe('JP')
  })

  it('finds nothing for a name that does not exist', () => {
    expect(COUNTRIES.filter((country) => matches(country, 'zzzz'))).toEqual([])
  })
})
