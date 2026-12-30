import { AppstoreOutlined, CheckSquareOutlined } from '@ant-design/icons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'
import { FilterChips } from '@/features/admin/filter/filter-chips'
import type { FilterGroup, FilterValues } from '@/features/admin/filter/filter-group'
import { FilterMenu } from '@/features/admin/filter/filter-menu'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { CardGrid } from '@/features/admin/list/cards'
import { RecordList } from '@/features/admin/list/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { RoleCard } from './role-card'
import { RoleDrawer } from './role-drawer'
import { permissionsQuery, rolesQuery, type Role } from './roles-api'

/** `yes`, `no` or nothing chosen. */
const toFlag = (value: string | undefined) => (value ? value === 'yes' : undefined)

const toFilter = (search: string, { active, system }: FilterValues) => ({
  search,
  isActive: toFlag(active),
  isSystem: toFlag(system),
})

/** `views` is the switch between this list and the permission table. */
export function RoleList({ list, views }: { list: ListParams; views: ReactNode }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [opened, setOpened] = useState<string>()
  const search = list.get('search')
  const values = { active: list.get('active'), system: list.get('system') }
  const query = useQuery(
    rolesQuery({ ...toFilter(search, values), page: list.page, pageSize: list.pageSize }),
  )
  const { data: permissions = [] } = useQuery(permissionsQuery)

  const groups: FilterGroup[] = [
    {
      name: 'active',
      label: t('admin.roles.state'),
      icon: <CheckSquareOutlined aria-hidden />,
      sections: [
        {
          options: [
            { value: 'yes', label: t('admin.roles.active') },
            { value: 'no', label: t('admin.roles.inactive') },
          ],
        },
      ],
    },
    {
      name: 'system',
      label: t('admin.roles.kind'),
      icon: <AppstoreOutlined aria-hidden />,
      sections: [
        {
          options: [
            { value: 'yes', label: t('admin.roles.system') },
            { value: 'no', label: t('admin.roles.custom') },
          ],
        },
      ],
    },
  ]

  return (
    <>
      <Toolbar>
        <SearchBar>
          <SearchField
            hint={t('admin.roles.search')}
            value={search}
            maxLength={100}
            onChange={(value) => list.set({ search: value })}
          />
          <FilterMenu
            groups={groups}
            values={values}
            onApply={list.set}
            total={{
              key: ['roles', search],
              load: (next) =>
                client.fetchQuery(rolesQuery({ ...toFilter(search, next), page: 1, pageSize: 1 })),
            }}
            show="admin.roles.show"
          />
        </SearchBar>
        {views}
      </Toolbar>
      <FilterChips groups={groups} values={values} onChange={list.set} />
      <RecordList
        query={query}
        list={list}
        loading="cards"
        search={search}
        onClearFilters={() => list.set({ search: '', active: '', system: '' })}
      >
        {(roles) => (
          <CardGrid>
            {roles.map((role) => (
              <RoleCard
                key={role.id}
                role={role}
                permissions={permissions}
                onOpen={() => setOpened(role.id)}
              />
            ))}
          </CardGrid>
        )}
      </RecordList>
      <RoleDrawer roleId={opened} onClose={() => setOpened(undefined)} />
    </>
  )
}

export function RoleState({ role }: { role: Role }) {
  const { t } = useTranslation()
  return (
    <StatusTag tone={role.isActive ? 'success' : 'neutral'}>
      {t(role.isActive ? 'admin.roles.active' : 'admin.roles.inactive')}
    </StatusTag>
  )
}
