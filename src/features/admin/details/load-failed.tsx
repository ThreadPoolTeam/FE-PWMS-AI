import type { UseQueryResult } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Scene } from '@/features/admin/list/states/scene'
import { ApiError } from '@/shared/http'

type LoadFailedProps = { query: UseQueryResult; onClose: () => void }

/** Instead of the details of one record. Asking again cannot bring back one that is not there. */
export function LoadFailed({ query, onClose }: LoadFailedProps) {
  const { t } = useTranslation()
  if (query.error instanceof ApiError && [400, 404, 422].includes(query.error.status)) {
    return (
      <Scene
        kind="filtered"
        title={t('admin.gone.title')}
        description={t('admin.gone.description')}
        action={{ label: t('admin.close'), run: onClose }}
      />
    )
  }
  return (
    <Scene
      kind="failed"
      title={t('admin.failed.one')}
      description={t(navigator.onLine ? 'admin.failed.server' : 'status.offline.description')}
      action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
    />
  )
}
