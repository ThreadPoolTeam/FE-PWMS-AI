import type { TFunction } from 'i18next'
import type { Change } from '@/features/admin/details/change-list'
import { policyFields, type Policy, type PolicyName } from './security-api'

export function policyChanges(before: Policy, after: Policy, t: TFunction): Change[] {
  const changes: Change[] = policyFields
    .filter(({ name }) => before[name] !== after[name])
    .map(({ name, max }) => {
      const show = (value: number) => policyValue(name, value, t)
      return {
        label: t(`admin.security.fields.${name}.label`),
        before: show(before[name]),
        after: show(after[name]),
        scale: { before: before[name], after: after[name], max },
      }
    })
  if (before.skipTurnstile !== after.skipTurnstile) {
    changes.push({
      label: t('admin.security.skipTurnstile.label'),
      before: skipText(before, t),
      after: skipText(after, t),
    })
  }
  return changes
}

export const policyValue = (name: PolicyName, value: number, t: TFunction) =>
  t(`admin.security.values.${name}`, { count: value })

export const skipText = ({ skipTurnstile }: Policy, t: TFunction) =>
  t(skipTurnstile ? 'admin.security.skipTurnstile.on' : 'admin.security.skipTurnstile.off')
