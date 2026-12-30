import type { TFunction } from 'i18next'
import type { Change } from '@/features/admin/details/change-list'
import { policyFields, type Policy } from './security-api'

export function policyChanges(before: Policy, after: Policy, t: TFunction): Change[] {
  return policyFields
    .filter(({ name }) => before[name] !== after[name])
    .map(({ name, max }) => {
      const show = (value: number) => t(`admin.security.values.${name}`, { count: value })
      return {
        label: t(`admin.security.fields.${name}.label`),
        before: show(before[name]),
        after: show(after[name]),
        scale: { before: before[name], after: after[name], max },
      }
    })
}
