import { useTranslation } from 'react-i18next'
import { useLogOut } from '@/features/account/use-log-out'
import { StatusPage } from '@/app/status-pages/status-pages'

/**
 * Stands in for the role-based home pages (SCR-09-H, 19-H, 24-H, 34-H). Once they exist, they go
 * inside AppLayout, which brings the menu and its own way to log out.
 */
export function HomePage() {
  const { t } = useTranslation()
  const logout = useLogOut()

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
