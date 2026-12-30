import { UserOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  includesText,
  type FilterGroup,
  type FilterOption,
} from '@/features/admin/filter/filter-group'
import { useSettled } from '@/features/admin/filter/use-settled'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { usersQuery, type User } from '@/features/admin/users/users-api'
import { can, profileQuery } from '@/shared/profile'

const LISTED = 50

/**
 * Searches on the backend, because there can be more people than one page holds. The backend only
 * finds names typed with their marks, so the people already listed are also searched here.
 */
export function useActorGroup(value: string): FilterGroup {
  const { t } = useTranslation()
  const [typed, setTyped] = useState('')
  const search = useSettled(typed)
  const { data: profile } = useQuery(profileQuery)
  const enabled = can(profile, 'USER_MANAGE')
  const { data: listed } = useQuery({ ...usersQuery({ page: 1, pageSize: LISTED }), enabled })
  const { data: found } = useQuery({
    ...usersQuery({ search, page: 1, pageSize: LISTED }),
    enabled: enabled && search !== '',
  })
  const name = usePersonName(value)

  const people = new Map<string, FilterOption>()
  const add = ({ id, fullName, employeeCode }: User) =>
    people.set(id, { value: id, label: fullName, note: employeeCode })
  for (const user of listed?.items ?? []) if (includesText(user.fullName, search)) add(user)
  if (search) for (const user of found?.items ?? []) add(user)

  return {
    name: 'actor',
    label: t('admin.audit.actor'),
    icon: <UserOutlined aria-hidden />,
    sections: [{ options: [...people.values()] }],
    onSearch: setTyped,
    current: name ? { value, label: name } : undefined,
  }
}
