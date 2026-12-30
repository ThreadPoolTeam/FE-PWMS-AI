import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'
import type { Role } from './roles-api'

export function RoleState({ role }: { role: Role }) {
  const { t } = useTranslation()
  return (
    <StatusTag tone={role.isActive ? 'success' : 'neutral'}>
      {t(role.isActive ? 'admin.roles.active' : 'admin.roles.inactive')}
    </StatusTag>
  )
}
