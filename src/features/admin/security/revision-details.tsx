import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection } from '@/features/admin/details/side-drawer'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { formatDateTime } from '@/shared/date'
import { policyChanges, policyValue, skipText } from './policy-changes'
import { policyFields, type Revision } from './security-api'

export function RevisionDetails({ revision, current }: { revision: Revision; current: Revision }) {
  const { t } = useTranslation()
  const name = usePersonName(revision.changedBy)
  const changes = policyChanges(current.value, revision.value, t)
  return (
    <>
      <Facts
        items={[
          {
            label: t('admin.security.by'),
            value: revision.changedBy ? (name ?? t('admin.missing')) : t('admin.system'),
          },
          { label: t('admin.security.at'), value: formatDateTime(revision.changedAt) },
          { label: t('admin.security.reason'), value: revision.reason },
        ]}
      />
      {changes.length > 0 && (
        <DrawerSection title={t('admin.security.ifRestored')}>
          <ChangeList changes={changes} />
        </DrawerSection>
      )}
      <DrawerSection title={t('admin.security.allValues')}>
        <Facts
          items={[
            ...policyFields.map(({ name: field }) => ({
              label: t(`admin.security.fields.${field}.label`),
              value: policyValue(field, revision.value[field], t),
            })),
            {
              label: t('admin.security.skipTurnstile.label'),
              value: skipText(revision.value, t),
            },
          ]}
        />
      </DrawerSection>
    </>
  )
}
