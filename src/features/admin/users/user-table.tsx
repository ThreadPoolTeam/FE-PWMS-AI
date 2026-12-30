import { useTranslation } from 'react-i18next'
import { Person } from '@/features/admin/details/people/person'
import { StatusTag } from '@/features/admin/details/status-tag'
import { DataTable, type Column } from '@/features/admin/list/table/data-table'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { formatDate } from '@/shared/date'
import { stateOf, stateTones } from './user-state'
import type { User } from './users-api'

/** Orders the backend knows. The first one is how the list starts. */
export const USER_SORT = [
  'employeeCode',
  'fullName',
  '-fullName',
  'department',
  '-createdAt',
  'createdAt',
] as const

export function UserTable({ users, list }: { users: User[]; list: ListParams }) {
  const { t } = useTranslation()
  const columns: Column<User>[] = [
    {
      name: 'person',
      title: t('admin.users.fullName'),
      width: '28%',
      sort: 'fullName',
      render: (user) => (
        <Person
          name={user.fullName}
          note={user.email}
          userId={user.hasAvatar ? user.id : undefined}
        />
      ),
    },
    {
      name: 'code',
      title: t('admin.users.employeeCode'),
      from: 'medium',
      sort: 'employeeCode',
      render: (user) => user.employeeCode,
    },
    {
      name: 'department',
      title: t('admin.users.department'),
      from: 'medium',
      sort: 'department',
      render: (user) => user.department,
    },
    {
      name: 'roles',
      title: t('admin.users.roles'),
      width: '20%',
      from: 'wide',
      render: (user) => user.roles.map(({ name }) => name).join(', ') || t('admin.users.noRole'),
    },
    {
      name: 'createdAt',
      title: t('admin.users.createdAt'),
      width: '112px',
      from: 'wide',
      sort: 'createdAt',
      render: (user) => formatDate(user.createdAt),
    },
    {
      name: 'state',
      title: t('admin.users.state'),
      width: '166px',
      render: (user) => {
        const state = stateOf(user)
        return <StatusTag tone={stateTones[state]}>{t(`admin.users.states.${state}`)}</StatusTag>
      },
    },
  ]
  return (
    <DataTable
      label={t('menu.users')}
      columns={columns}
      records={users}
      isOff={(user) => !user.isActive}
      openedId={list.opened}
      onOpen={(user) => list.open(user.id)}
      list={list}
      defaultSort={USER_SORT[0]}
    />
  )
}
