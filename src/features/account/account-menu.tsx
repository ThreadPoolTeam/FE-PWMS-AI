import { EllipsisOutlined, LogoutOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Dropdown } from 'antd'
import { useTranslation } from 'react-i18next'
import { profileQuery } from '@/shared/profile'
import { letters } from '@/shared/letters'
import styles from './account-menu.module.css'
import { useLogOut } from './use-log-out'

/** First and last word, because the given name comes last in Vietnamese. */
function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/)
  const ends = words.length > 1 ? [words[0], words.at(-1)] : words
  return ends.map((word) => letters(word ?? '')[0]?.toUpperCase()).join('')
}

/** The signed-in user at the bottom of the sidebar. Shows nothing when nobody is signed in. */
export function AccountMenu({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const logout = useLogOut()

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
