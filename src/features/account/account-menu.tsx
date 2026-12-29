import { EllipsisOutlined, LogoutOutlined } from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Dropdown } from 'antd'
import { useTranslation } from 'react-i18next'
import { useToast } from '@/shared/toast/toast-context'
import { getProfile, logOut } from './account-api'
import styles from './account-menu.module.css'

/** First and last word, because the given name comes last in Vietnamese. */
function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/)
  const ends = words.length > 1 ? [words[0], words.at(-1)] : words
  return ends.map((word) => word?.charAt(0).toUpperCase()).join('')
}

/** The signed-in user at the bottom of the sidebar. Shows nothing when nobody is signed in. */
export function AccountMenu({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: ({ signal }) => getProfile(signal),
    staleTime: Infinity,
  })
  const logout = useMutation({
    mutationFn: logOut,
    // Drops everything the previous user loaded, not only the profile.
    onSuccess: () => queryClient.resetQueries(),
    onError: (error) =>
      toast.error(t('account.logout'), {
        error,
        action: { kind: 'retry', run: () => logout.mutate() },
      }),
  })

  if (!profile) return null

  const roles = profile.roles.filter((role) => role.isActive).map((role) => role.name)

  return (
    <Dropdown
      trigger={['click']}
      placement="topLeft"
      menu={{
        items: [
          {
            key: 'logout',
            icon: <LogoutOutlined aria-hidden />,
            label: t('account.logout'),
            disabled: logout.isPending,
          },
        ],
        onClick: () => logout.mutate(),
      }}
    >
      <button
        type="button"
        className={styles.button}
        data-collapsed={collapsed}
        aria-haspopup="menu"
        aria-label={t('account.menu', { name: profile.fullName })}
      >
        <span className={styles.avatar}>{initials(profile.fullName)}</span>
        <span className={styles.text}>
          <strong>{profile.fullName}</strong>
          <small>{roles.join(', ')}</small>
        </span>
        <EllipsisOutlined className={styles.more} aria-hidden />
      </button>
    </Dropdown>
  )
}
