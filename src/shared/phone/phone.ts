import {
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
  type CountryCode,
  type PhoneNumber,
} from 'libphonenumber-js/max'
import examples from 'libphonenumber-js/mobile/examples'

/** Picked until someone chooses another country. A number without a country code is read as this one. */
export const HOME: CountryCode = 'VN'
/** Room for the longest national number with its spaces and brackets. */
export const MAX_TYPED = 20

export type Country = { code: CountryCode; name: string; dial: string; key: string }

/** Lower case without Vietnamese marks, so “nhat” finds Nhật Bản. */
export const fold = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/giu, 'd').toLowerCase()

const names = new Intl.DisplayNames(['vi'], { type: 'region' })

/** Viet Nam first, the rest by their Vietnamese name. */
export const COUNTRIES: Country[] = (() => {
  const all = getCountries().map((code) => {
    const name = names.of(code) ?? code
    const dial = getCountryCallingCode(code)
    return { code, name, dial, key: fold(`${name} ${code} +${dial}`) }
  })
  const order = new Intl.Collator('vi')
  return [
    ...all.filter(({ code }) => code === HOME),
    ...all.filter(({ code }) => code !== HOME).sort((a, b) => order.compare(a.name, b.name)),
  ]
})()

const BY_CODE = new Map(COUNTRIES.map((country) => [country.code, country]))
export const countryOf = (code: CountryCode) => BY_CODE.get(code) ?? BY_CODE.get(HOME)!

/** Matches the name, the two letter code or the calling code, typed with or without +. */
export const matches = (country: Country, query: string) => {
  const typed = fold(query.trim())
  return typed === '' || country.key.includes(typed) || country.dial === typed.replace(/^\+/, '')
}

/** Lower comes first: the name or code starts with what was typed, then a later word does, then anything else. */
export const rank = (country: Country, query: string) => {
  const typed = fold(query.trim()).replace(/^\+/, '')
  const name = fold(country.name)
  if (name.startsWith(typed) || country.code.toLowerCase() === typed || country.dial === typed)
    return 0
  return name.split(/[\s-]+/u).some((word) => word.startsWith(typed)) ? 1 : 2
}

/** Mobile and landline numbers only, as the server accepts. */
const accepted = (number: PhoneNumber | undefined): number is PhoneNumber =>
  number !== undefined &&
  number.isValid() &&
  ['MOBILE', 'FIXED_LINE', 'FIXED_LINE_OR_MOBILE'].includes(number.getType() ?? '')

/** Empty, or a real number in international form such as +84905123456. */
export const isPhone = (value: string) => value === '' || accepted(parse(value))

const parse = (value: string, country?: CountryCode) => {
  try {
    return parsePhoneNumberFromString(value, country ? { defaultCountry: country } : HOME)
  } catch {
    return undefined
  }
}

/**
 * What the form keeps: the number in international form when it is real, otherwise the country code
 * and what was typed, which the check then refuses.
 */
export function toValue(typed: string, country: CountryCode) {
  const text = typed.trim()
  if (text === '') return ''
  const number = parse(text, country)
  return accepted(number) ? number.number : `+${countryOf(country).dial} ${text}`
}

/** Splits a saved number back into the country and the part typed in the field. */
export function fromValue(value: string | null | undefined): {
  country: CountryCode
  typed: string
} {
  if (!value) return { country: HOME, typed: '' }
  const number = parse(value)
  if (!number?.country) {
    const typed = /^\+\d+ (.*)$/.exec(value)?.[1]
    const country = COUNTRIES.find(({ dial }) => value.startsWith(`+${dial} `))?.code
    return typed && country ? { country, typed } : { country: HOME, typed: value }
  }
  return { country: number.country, typed: number.formatNational() }
}

/** A saved number read back through the same rules, so one saved in another form still compares equal. */
export function samePhone(value: string | null | undefined) {
  const { country, typed } = fromValue(value)
  return toValue(typed, country)
}

/** Keeps digits, spaces, brackets and hyphens, and a + only at the start. */
export const typeable = (text: string) =>
  text
    .replace(/[^\d\s()+-]/g, '')
    .replace(/(?!^)\+/g, '')
    .replace(/^\s+/, '')

/** A pasted number with its own country code picks that country. */
export function readTyped(text: string, country: CountryCode) {
  const typed = typeable(text).slice(0, MAX_TYPED)
  if (!typed.startsWith('+')) return { country, typed }
  const number = parse(typed)
  return number?.country
    ? { country: number.country, typed: number.formatNational() }
    : { country, typed: typed.slice(1) }
}

/** Vietnamese numbers the way people write them here, others with their country code. */
export function displayPhone(value: string | null | undefined) {
  if (!value) return ''
  const number = parse(value)
  if (!number) return value
  return number.country === HOME ? number.formatNational() : number.formatInternational()
}

/** A sample number for the country, written the way the field expects it. */
export const examplePhone = (country: CountryCode) =>
  getExampleNumber(country, examples)?.formatNational() ?? ''
