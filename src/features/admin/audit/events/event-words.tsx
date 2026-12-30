import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'

/** Codes added to the backend later show a general name instead of the code. */
export const actionName = (action: string, t: TFunction): string =>
  t(`admin.audit.actions.${action}`, { defaultValue: t('admin.audit.other') })

/** People write reasons in words. The system writes codes, which are hidden when unknown. */
export const reasonText = (reason: string | null, t: TFunction): string =>
  reason && /^[A-Z_]+$/.test(reason)
    ? t(`admin.audit.codes.${reason}`, { defaultValue: '' })
    : (reason ?? '')

export function EventResult({ succeeded }: { succeeded: boolean }) {
  const { t } = useTranslation()
  return (
    <StatusTag tone={succeeded ? 'success' : 'error'}>
      {t(succeeded ? 'admin.audit.succeeded' : 'admin.audit.failed')}
    </StatusTag>
  )
}
