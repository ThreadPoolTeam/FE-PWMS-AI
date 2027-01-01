import { EllipsisOutlined, IdcardOutlined, LogoutOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Dropdown } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Avatar } from '@/features/admin/details/people/person'
import { profileQuery } from '@/shared/profile'
import styles from './account-menu.module.css'
import { useLogOut } from './use-log-out'

/** The signed-in user at the bottom of the sidebar. Shows nothing when nobody is signed in. */
export function AccountMenu({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const navigate = useNavigate()
  const logout = useLogOut()

  if (!profile) return null

  const roles = profile.roles.filter((role) => role.isActive).map((role) => role.name)

  return (
    <Dropdown
      trigger={['click']}
      placement="topLeft"
      menu={{
        items: [
          { key: 'me', icon: <IdcardOutlined aria-hidden />, label: t('menu.me') },
          {
            key: 'logout',
            icon: <LogoutOutlined aria-hidden />,
            label: t('account.logout'),
            disabled: logout.isPending,
          },
        ],
        onClick: ({ key }) => (key === 'me' ? void navigate('/me') : logout.mutate()),
      }}
    >
      <button
        type="button"
        className={styles.button}
        data-collapsed={collapsed}
        aria-haspopup="menu"
        aria-label={t('account.menu', { name: profile.fullName })}
        title={profile.fullName}
      >
        <Avatar
          name={profile.fullName}
          userId={profile.hasAvatar ? profile.id : undefined}
          version={profile.version}
          size="small"
        />
        <span className={styles.text}>
          <strong>{profile.fullName}</strong>
          <small>{roles.join(', ')}</small>
        </span>
        <EllipsisOutlined className={styles.more} aria-hidden />
      </button>
    </Dropdown>
  )
}
