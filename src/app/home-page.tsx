import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'
import { StatusPage } from '@/app/status-pages/status-pages'
import { useLogOut } from '@/features/account/use-log-out'
import { profileQuery } from '@/shared/profile'
import { sectionsFor } from './sections'

/**
 * Stands in for the role-based home pages (SCR-09-H, 19-H, 24-H, 34-H). Administrators go straight
 * to the first page they may use. The other roles have no page yet.
 */
export function HomePage() {
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const logout = useLogOut()

  const [first] = sectionsFor(profile)
  if (first) return <Navigate to={first.path} replace />

  return (
    <StatusPage
      status={501}
      action={{
        label: t('account.logout'),
        pending: logout.isPending,
        run: () => logout.mutate(),
      }}
    />
  )
}
