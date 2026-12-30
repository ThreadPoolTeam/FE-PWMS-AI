import {
  ApartmentOutlined,
  CheckSquareOutlined,
  PlusOutlined,
  TeamOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterChips } from '@/features/admin/filter/filter-chips'
import type { FilterGroup, FilterValues } from '@/features/admin/filter/filter-group'
import { FilterMenu } from '@/features/admin/filter/filter-menu'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { CardGrid } from '@/features/admin/list/cards'
import { PageHeader } from '@/features/admin/list/page-header'
import { RecordList } from '@/features/admin/list/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useListParams } from '@/features/admin/list/use-list-params'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import { UserFormDrawer } from './form/user-form-drawer'
import { ImportDrawer } from './import/import-drawer'
import { UserCard } from './user-card'
import { UserDrawer } from './user-drawer'
import { isUserState, stateFilters } from './user-state'
import { usersQuery } from './users-api'

const STATES = ['active', 'invited', 'locked', 'inactive'] as const

const toFilter = (search: string, { role, state = '', department }: FilterValues) => ({
  search,
  roleId: role,
  department,
  ...(isUserState(state) ? stateFilters[state] : {}),
})

export function UsersPage() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const list = useListParams()
  const [opened, setOpened] = useState<string>()
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)

  const search = list.get('search')
  const state = list.get('state')
  const values = {
    role: list.get('role'),
    state: isUserState(state) ? state : '',
    department: list.get('department'),
  }
  const query = useQuery(
    usersQuery({ ...toFilter(search, values), page: list.page, pageSize: list.pageSize }),
  )
  const { data: roles } = useQuery(allRolesQuery)
  const filtered = Boolean(search) || Object.values(values).some(Boolean)

  const groups: FilterGroup[] = [
    {
      name: 'role',
      label: t('admin.users.role'),
      icon: <TeamOutlined aria-hidden />,
      sections: [
        { options: roles?.items.map(({ id, name }) => ({ value: id, label: name })) ?? [] },
      ],
    },
    {
      name: 'state',
      label: t('admin.users.state'),
      icon: <CheckSquareOutlined aria-hidden />,
      sections: [
        { options: STATES.map((value) => ({ value, label: t(`admin.users.states.${value}`) })) },
      ],
    },
    {
      name: 'department',
      label: t('admin.users.department'),
      icon: <ApartmentOutlined aria-hidden />,
      text: { hint: t('admin.users.departmentHint'), maxLength: 100 },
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
      <Toolbar>
        <SearchBar>
          <SearchField
            hint={t('admin.users.search')}
            value={search}
            maxLength={254}
            onChange={(value) => list.set({ search: value })}
          />
          <FilterMenu
            groups={groups}
            values={values}
            onApply={list.set}
            total={{
              key: ['users', search],
              load: (next) =>
                client.fetchQuery(usersQuery({ ...toFilter(search, next), page: 1, pageSize: 1 })),
            }}
            show="admin.users.show"
          />
        </SearchBar>
      </Toolbar>
      <FilterChips groups={groups} values={values} onChange={list.set} />
      <RecordList
        query={query}
        list={list}
        loading="cards"
        search={search}
        onClearFilters={() => list.set({ search: '', role: '', state: '', department: '' })}
      >
        {(users) => (
          <CardGrid>
            {users.map((user) => (
              <UserCard key={user.id} user={user} onOpen={() => setOpened(user.id)} />
            ))}
          </CardGrid>
        )}
      </RecordList>
      <UserDrawer userId={opened} onClose={() => setOpened(undefined)} />
      <UserFormDrawer open={creating} onClose={() => setCreating(false)} />
      <ImportDrawer open={importing} onClose={() => setImporting(false)} />
    </>
  )
}
