import type { ReactNode } from 'react'

export type FilterOption = {
  value: string
  label: string
  /** Tells two people with the same name apart, or says how many there are. */
  note?: string
}

/** One condition of the filter. Several values mean any of them. */
export type FilterGroup = {
  /** Name of the URL parameter. */
  name: string
  label: string
  icon: ReactNode
  /** Choices, under a heading when there are kinds of them. */
  sections: { label?: string; options: FilterOption[] }[]
  /** For choices that are searched on the backend. */
  onSearch?: (text: string) => void
  /** Names of the values in use, when the choices may not include them. */
  known?: FilterOption[]
}

/** Values by condition. An empty list means the condition is off. */
export type FilterValues = Record<string, string[]>

export const optionsOf = (group: FilterGroup): FilterOption[] =>
  group.sections.flatMap(({ options }) => options)

/** The words for a value. Undefined while the choices are still loading. */
export const labelOf = (group: FilterGroup, value: string): string | undefined =>
  [...optionsOf(group), ...(group.known ?? [])].find((option) => option.value === value)?.label

export const countOf = (values: FilterValues): number => Object.values(values).flat().length

/** Adds the value, or takes it out when it is already there. */
export function toggled(values: FilterValues, name: string, value: string): FilterValues {
  const chosen = values[name] ?? []
  return {
    ...values,
    [name]: chosen.includes(value) ? chosen.filter((one) => one !== value) : [...chosen, value],
  }
}

/** For a condition with two sides. Both sides chosen is the same as neither. */
export const toFlag = (chosen: string[] = [], yes: string): boolean | undefined =>
  chosen.length === 1 ? chosen[0] === yes : undefined

const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

/** Finds "Quản lý" when someone types "quan ly". */
export const includesText = (text: string, typed: string) => plain(text).includes(plain(typed))
