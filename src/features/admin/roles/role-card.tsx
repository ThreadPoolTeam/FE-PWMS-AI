import { EllipsisOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { PeopleStack } from '@/features/admin/details/people-stack'
import { StatusTag } from '@/features/admin/details/status-tag'
import styles from './role-card.module.css'
import type { PermissionView, Role } from './roles-api'

type RoleCardProps = {
  role: Role
  permissions: PermissionView[]
  onOpen: () => void
  /** Lights up the same role in the permission table below. */
  onPoint: (id: string) => void
}

/** One square per permission of the system, in the same order on every card, so roles compare. */
export function RoleCard({ role, permissions, onOpen, onPoint }: RoleCardProps) {
  const { t } = useTranslation()
  return (
    <li className={styles.card} data-off={!role.isActive}>
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={() => onPoint(role.id)}
        onPointerLeave={() => onPoint('')}
        onFocus={() => onPoint(role.id)}
        onBlur={() => onPoint('')}
      >
        <span className={styles.name}>
          <b>{role.name}</b>
          {role.isActive ? (
            !role.isSystem && <StatusTag tone="info">{t('admin.roles.custom')}</StatusTag>
          ) : (
            <StatusTag tone="neutral">{t('admin.roles.inactive')}</StatusTag>
          )}
          <EllipsisOutlined aria-hidden />
        </span>
        <span className={styles.description}>
          {role.description || t('admin.roles.noDescription')}
        </span>
        <span className={styles.foot}>
          <PeopleStack people={role.members ?? []} total={role.memberCount ?? 0} />
          <span className={styles.permissions}>
            <span className={styles.squares} aria-hidden>
              {permissions.slice(0, 12).map(({ id }) => (
                <i key={id} data-on={role.permissions.some((permission) => permission.id === id)} />
              ))}
            </span>
            <small>{t('admin.roles.permissionCount', { count: role.permissions.length })}</small>
          </span>
        </span>
      </button>
    </li>
  )
}
