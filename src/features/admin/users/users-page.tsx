import { PlusOutlined, UploadOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, type TableProps } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Person } from '@/features/admin/details/person'
import { StatusTag } from '@/features/admin/details/status-tag'
import { FilterBar, SearchFilter, SelectFilter, TextFilter } from '@/features/admin/list/filter-bar'
import { ListCard } from '@/features/admin/list/list-card'
import { PageHeader } from '@/features/admin/list/page-header'
import { useListParams } from '@/features/admin/list/use-list-params'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import { ImportDrawer } from './import/import-drawer'
import { UserDrawer } from './user-drawer'
import { UserFormDrawer } from './form/user-form-drawer'
import { isUserState, stateFilters, stateOf, stateTones } from './user-state'
import { usersQuery, type User } from './users-api'

const STATES = ['active', 'invited', 'locked', 'inactive'] as const

export function UsersPage() {
  const { t } = useTranslation()
  const list = useListParams()
  const [opened, setOpened] = useState<string>()
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)

  const [search, role, state, department] = ['search', 'role', 'state', 'department'].map(list.get)
  const query = useQuery(
    usersQuery({
      search,
      roleId: role,
      department,
      ...(state && isUserState(state) ? stateFilters[state] : {}),
      page: list.page,
      pageSize: list.pageSize,
    }),
  )
  const { data: roles } = useQuery(allRolesQuery)
  const filtered = Boolean(search || role || state || department)

  const columns: TableProps<User>['columns'] = [
    {
      title: t('admin.users.person'),
      render: (_, user) => (
        <Person
          name={user.fullName}
          note={user.email}
          userId={user.hasAvatar ? user.id : undefined}
        />
      ),
    },
    { title: t('admin.users.employeeCode'), dataIndex: 'employeeCode', className: 'medium' },
    { title: t('admin.users.department'), dataIndex: 'department', className: 'wide' },
    {
      title: t('admin.users.roles'),
      className: 'medium',
      render: (_, user) => user.roles.map(({ name }) => name).join(', ') || t('admin.missing'),
    },
    {
      title: t('admin.users.state'),
      render: (_, user) => (
        <StatusTag tone={stateTones[stateOf(user)]}>
          {t(`admin.users.states.${stateOf(user)}`)}
        </StatusTag>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('menu.users')}
        note={
          query.data &&
          t(filtered ? 'admin.users.matching' : 'admin.users.count', {
            count: query.data.totalCount,
          })
        }
        actions={
          <>
            <Button icon={<UploadOutlined aria-hidden />} onClick={() => setImporting(true)}>
              {t('admin.users.import.open')}
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined aria-hidden />}
              onClick={() => setCreating(true)}
            >
              {t('admin.users.create')}
            </Button>
          </>
        }
      />
      <FilterBar>
        <SearchFilter
          hint={t('admin.users.search')}
          value={search ?? ''}
          maxLength={254}
          onChange={(value) => list.set({ search: value })}
        />
        <SelectFilter
          label={t('admin.users.role')}
          value={role ?? ''}
          options={roles?.items.map(({ id, name }) => ({ value: id, label: name })) ?? []}
          onChange={(value) => list.set({ role: value })}
        />
        <SelectFilter
          label={t('admin.users.state')}
          value={state && isUserState(state) ? state : ''}
          options={STATES.map((value) => ({ value, label: t(`admin.users.states.${value}`) }))}
          onChange={(value) => list.set({ state: value })}
        />
        <TextFilter
          label={t('admin.users.department')}
          value={department ?? ''}
          maxLength={100}
          onChange={(value) => list.set({ department: value })}
        />
      </FilterBar>
      <ListCard
        query={query}
        list={list}
        columns={columns}
        rowKey={(user) => user.id}
        onOpen={(user) => setOpened(user.id)}
        search={search}
        onClearFilters={() => list.set({ search: '', role: '', state: '', department: '' })}
      />
      <UserDrawer userId={opened} onClose={() => setOpened(undefined)} />
      <UserFormDrawer open={creating} onClose={() => setCreating(false)} />
      <ImportDrawer open={importing} onClose={() => setImporting(false)} />
    </>
  )
}
