import { HistoryOutlined, SettingOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import { can, type Permission, type Profile } from '@/shared/profile'

type Section = {
  path: string
  permission: Permission
  icon: ReactNode
  /** Translation keys. */
  label: string
  group: string
}

/** Pages of the app, in menu order. The menu and the access check both read this list. */
export const sections: Section[] = [
  {
    path: '/system/users',
    permission: 'USER_MANAGE',
    icon: <UserOutlined />,
    label: 'menu.users',
    group: 'menu.people',
  },
  {
    path: '/system/roles',
    permission: 'ROLE_MANAGE',
    icon: <TeamOutlined />,
    label: 'menu.roles',
    group: 'menu.people',
  },
  {
    path: '/system/security',
    permission: 'CONFIG_MANAGE',
    icon: <SettingOutlined />,
    label: 'menu.security',
    group: 'menu.system',
  },
  {
    path: '/system/audit',
    permission: 'AUDIT_VIEW',
    icon: <HistoryOutlined />,
    label: 'menu.audit',
    group: 'menu.system',
  },
]

export function sectionsFor(profile: Profile | undefined): Section[] {
  return sections.filter(({ permission }) => can(profile, permission))
}
