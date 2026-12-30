import type { ReactNode } from 'react'

export type FilterOption = {
  value: string
  label: string
  /** Tells two people with the same name apart. */
  note?: string
}

/** One condition of the filter. The backend takes a single value for each. */
export type FilterGroup = {
  /** Name of the URL parameter. */
  name: string
  label: string
  icon: ReactNode
  /** Choices, under a heading when there are kinds of them. */
  sections?: { label?: string; options: FilterOption[] }[]
  /** Typed instead of chosen. */
  text?: { hint: string; maxLength: number }
  /** For choices that are searched on the backend. */
  onSearch?: (text: string) => void
  /** The value in use, when the choices may not include it. */
  current?: FilterOption
}

/** Values by name. An empty string means the condition is off. */
export type FilterValues = Record<string, string>

export const optionsOf = (group: FilterGroup): FilterOption[] =>
  group.sections?.flatMap(({ options }) => options) ?? []

/** The words for a value. Undefined while the choices are still loading. */
export const labelOf = (group: FilterGroup, value: string): string | undefined =>
  group.text
    ? value
    : [...optionsOf(group), group.current].find((option) => option?.value === value)?.label

const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

/** Finds "Quản lý" when someone types "quan ly". */
export const includesText = (text: string, typed: string) => plain(text).includes(plain(typed))
