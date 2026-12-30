import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'
import { RecordCard } from '@/features/admin/list/cards'
import styles from './role-card.module.css'
import type { PermissionView, Role } from './roles-api'

type RoleCardProps = { role: Role; permissions: PermissionView[]; onOpen: () => void }

/** One square per permission of the system, in the same order on every card, so roles compare. */
export function RoleCard({ role, permissions, onOpen }: RoleCardProps) {
  const { t } = useTranslation()
  const held = role.permissions.length
  return (
    <RecordCard off={!role.isActive} onOpen={onOpen}>
      <span className={styles.name}>
        <b>{role.name}</b>
        {!role.isActive && <StatusTag tone="neutral">{t('admin.roles.inactive')}</StatusTag>}
      </span>
      {role.description && <span className={styles.description}>{role.description}</span>}
      <span className={styles.permissions}>
        <span className={styles.squares} aria-hidden>
          {permissions.map(({ id }) => (
            <i key={id} data-on={role.permissions.some((permission) => permission.id === id)} />
          ))}
        </span>
        <small>
          {held ? t('admin.roles.permissionCount', { count: held }) : t('admin.roles.noPermission')}
        </small>
        {!role.isSystem && <small className={styles.kind}>{t('admin.roles.custom')}</small>}
      </span>
    </RecordCard>
  )
}
