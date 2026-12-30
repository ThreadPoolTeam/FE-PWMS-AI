import {
  ApartmentOutlined,
  PlusOutlined,
  TeamOutlined,
  UploadOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterChips } from '@/features/admin/filter/conditions/filter-chips'
import {
  countOf,
  type FilterGroup,
  type FilterValues,
} from '@/features/admin/filter/conditions/filter-group'
import { FilterMenu } from '@/features/admin/filter/conditions/filter-menu'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { Card } from '@/features/admin/list/card'
import { PageHeader } from '@/features/admin/list/page-header'
import { QuickTabs } from '@/features/admin/list/quick-tabs'
import { RecordList } from '@/features/admin/list/table/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useListParams } from '@/features/admin/list/use-list-params'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import { UserFormDrawer } from './form/user-form-drawer'
import { ImportDrawer } from './import/import-drawer'
import { UserDrawer } from './user-drawer'
import { isUserState, stateFilters } from './user-state'
import { UserTable, USER_SORT } from './user-table'
import { departmentsQuery, usersQuery, usersSummaryQuery } from './users-api'

const STATES = ['active', 'invited', 'locked', 'inactive'] as const

const toFilter = (search: string, state: string, { role, department }: FilterValues) => ({
  search,
  roleId: role,
  departments: department,
  ...(isUserState(state) ? stateFilters[state] : {}),
})

export function UsersPage() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const list = useListParams()
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)

  const search = list.get('search')
  const chosen = list.get('state')
  const state = isUserState(chosen) ? chosen : ''
  const sort = list.get('sort')
  const values = { role: list.all('role'), department: list.all('department') }
  const query = useQuery(
    usersQuery({
      ...toFilter(search, state, values),
      sort,
      page: list.page,
      pageSize: list.pageSize,
    }),
  )
  const { data: summary } = useQuery(
    usersSummaryQuery({ search, roleId: values.role, departments: values.department }),
  )
  const { data: roles } = useQuery(allRolesQuery)
  const { data: departments } = useQuery(departmentsQuery)
  const filtered = Boolean(search || state) || countOf(values) > 0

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
      name: 'department',
      label: t('admin.users.department'),
      icon: <ApartmentOutlined aria-hidden />,
      sections: [
        {
          options:
            departments?.map(({ name, userCount }) => ({
              value: name,
              label: name,
              note: t('admin.users.people', { count: userCount }),
            })) ?? [],
        },
      ],
    },
  ]

  return (
    <>
      <PageHeader
        title={t('menu.users')}
        icon={<UserOutlined />}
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
      <Card label={t('menu.users')}>
        <Toolbar>
          <QuickTabs
            label={t('admin.users.state')}
            value={state}
            onChange={(value) => list.set({ state: value })}
            tabs={[
              { value: '', label: t('admin.users.anyState'), count: summary?.total },
              ...STATES.map((value) => ({
                value,
                label: t(`admin.users.states.${value}`),
                count: summary?.[value],
                urgent: value === 'locked',
              })),
            ]}
          />
          <SearchBar>
            <SearchField
              hint={t('admin.users.search')}
              value={search}
              maxLength={254}
              onChange={(value) => list.set({ search: value })}
            />
            <SortMenu
              options={USER_SORT.map((value) => ({
                value,
                label: t(`admin.users.sort.${value}`),
              }))}
              value={sort}
              onChange={(value) => list.set({ sort: value })}
            />
            <FilterMenu
              groups={groups}
              values={values}
              onApply={list.set}
              total={{
                key: ['users', search, state],
                load: (next) =>
                  client.fetchQuery(
                    usersQuery({ ...toFilter(search, state, next), page: 1, pageSize: 1 }),
                  ),
              }}
              show="admin.users.show"
            />
          </SearchBar>
        </Toolbar>
        <FilterChips groups={groups} values={values} onChange={list.set} />
        <RecordList
          query={query}
          list={list}
          search={search}
          onClearFilters={() => list.set({ search: '', role: '', state: '', department: '' })}
        >
          {(users) => <UserTable users={users} list={list} />}
        </RecordList>
      </Card>
      <UserDrawer userId={list.opened || undefined} onClose={() => list.open('')} />
      <UserFormDrawer open={creating} onClose={() => setCreating(false)} />
      <ImportDrawer open={importing} onClose={() => setImporting(false)} />
    </>
  )
}
