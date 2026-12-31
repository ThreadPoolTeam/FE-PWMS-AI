import type { FocusEvent, FormEvent } from 'react'
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form'

/**
 * Checks password fields from the top down, in whatever order they were filled in. React Hook Form
 * alone only checks the field that was left, so the others would keep an outdated answer. Goes on
 * the form element, with the names in the order shown.
 */
export function useTopDownCheck<T extends FieldValues>(
  { getValues, getFieldState, trigger }: UseFormReturn<T>,
  names: FieldPath<T>[],
) {
  /** What the backend said has no type. It stays until that field itself changes. */
  const checkedHere = (name: FieldPath<T>) => getFieldState(name).error?.type !== undefined
  const nameOf = (element: EventTarget | null) =>
    names.findIndex((name) => element instanceof HTMLInputElement && element.name === name)

  return {
    onBlur: ({ target, relatedTarget }: FocusEvent) => {
      const left = nameOf(target)
      if (left < 0) return
      const entered = nameOf(relatedTarget)
      const others = names.filter(
        (name, index) =>
          index !== left &&
          index !== entered &&
          (index < left || getValues(name) !== '') &&
          !getFieldState(name).error,
      )
      if (others.length > 0) void trigger(others)
    },
    onChange: ({ target }: FormEvent) => {
      const changed = nameOf(target)
      if (changed < 0) return
      const below = names.filter((name, index) => index > changed && checkedHere(name))
      if (below.length > 0) void trigger(below)
    },
  }
}
