/** The day the current wording took effect. Change it together with the wording. */
export const EFFECTIVE_FROM = '2027-01-01T00:00:00+07:00'

/** Public pages about data and rules, in the order the footer lists them. Each id is also the path. */
export const POLICIES = ['privacy', 'security', 'terms'] as const
export type Policy = (typeof POLICIES)[number]

/** One part of a page, as written in `translation.json`. Its parts appear in this order. */
export type PolicySection = {
  id: string
  title: string
  text?: string[]
  list?: string[]
  table?: { head: string[]; rows: string[][] }
  after?: string[]
}
