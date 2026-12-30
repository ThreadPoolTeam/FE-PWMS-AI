import { UserOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FilterGroup } from '@/features/admin/filter/conditions/filter-group'
import { useSettled } from '@/features/admin/filter/use-settled'
import { usePeopleNames } from '@/features/admin/users/use-person-name'
import { usersQuery } from '@/features/admin/users/users-api'
import { can, profileQuery } from '@/shared/profile'

const LISTED = 50

/** Searches on the backend, because there can be more people than one page holds. */
export function useActorGroup(chosen: string[]): FilterGroup {
  const { t } = useTranslation()
  const [typed, setTyped] = useState('')
  const search = useSettled(typed)
  const { data: profile } = useQuery(profileQuery)
  const { data: found } = useQuery({
    ...usersQuery({ search, page: 1, pageSize: LISTED }),
    enabled: can(profile, 'USER_MANAGE'),
  })
  const names = usePeopleNames(chosen)

  const people =
    found?.items.map(({ id, fullName, employeeCode }) => ({
      value: id,
      label: fullName,
      note: employeeCode,
    })) ?? []

  return {
    name: 'actor',
    label: t('admin.audit.actor'),
    icon: <UserOutlined aria-hidden />,
    sections: [{ options: people }],
    onSearch: setTyped,
    known: [...names].map(([value, label]) => ({ value, label })),
  }
}
