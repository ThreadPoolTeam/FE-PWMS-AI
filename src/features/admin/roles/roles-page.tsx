import {
  AppstoreOutlined,
  CheckSquareOutlined,
  PlusOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterChips } from '@/features/admin/filter/filter-chips'
import type { FilterGroup, FilterValues } from '@/features/admin/filter/filter-group'
import { FilterMenu } from '@/features/admin/filter/filter-menu'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { Card } from '@/features/admin/list/card'
import { PageHeader } from '@/features/admin/list/page-header'
import { RecordList } from '@/features/admin/list/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useListParams } from '@/features/admin/list/use-list-params'
import { PermissionTable } from './permission-table'
import { RoleCard } from './role-card'
import { RoleDialog } from './role-dialog'
import { RoleDrawer } from './role-drawer'
import styles from './roles-page.module.css'
import { allRolesQuery, permissionsQuery, rolesQuery } from './roles-api'

const SORT = ['code', 'name', '-name', '-memberCount'] as const
/** The largest page the backend gives. The table below needs every role at once. */
const EVERY = { page: 1, pageSize: 200 }

/** `yes`, `no` or nothing chosen. */
const toFlag = (value: string | undefined) => (value ? value === 'yes' : undefined)

const toFilter = (search: string, { active, system }: FilterValues) => ({
  search,
  isActive: toFlag(active),
  isSystem: toFlag(system),
})

/** Who holds each role above, what each role may do below. */
export function RolesPage() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const list = useListParams()
  const [creating, setCreating] = useState(false)
  const [pointed, setPointed] = useState('')
  const search = list.get('search')
  const sort = list.get('sort')
  const values = { active: list.get('active'), system: list.get('system') }
  const { data: all } = useQuery(allRolesQuery)
  const query = useQuery(rolesQuery({ ...toFilter(search, values), sort, ...EVERY }))
  const { data: permissions = [] } = useQuery(permissionsQuery)

  const yesOrNo = (name: string, label: string, icon: FilterGroup['icon'], words: string[]) => ({
    name,
    label,
    icon,
    sections: [
      { options: words.map((word, index) => ({ value: index === 0 ? 'yes' : 'no', label: word })) },
    ],
  })
  const groups: FilterGroup[] = [
    yesOrNo('active', t('admin.roles.state'), <CheckSquareOutlined aria-hidden />, [
      t('admin.roles.active'),
      t('admin.roles.inactive'),
    ]),
    yesOrNo('system', t('admin.roles.kind'), <AppstoreOutlined aria-hidden />, [
      t('admin.roles.system'),
      t('admin.roles.custom'),
    ]),
  ]

  return (
    <>
      <PageHeader
        title={t('menu.roles')}
        icon={<TeamOutlined />}
        note={
          all &&
          t('admin.roles.overview', { count: all.totalCount, permissions: permissions.length })
        }
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined aria-hidden />}
            onClick={() => setCreating(true)}
          >
            {t('admin.roles.create')}
          </Button>
        }
      />
      <Card label={t('menu.roles')}>
        <Toolbar>
          <h2 className={styles.title}>{t('admin.roles.list')}</h2>
          <SearchBar>
            <SearchField
              hint={t('admin.roles.search')}
              value={search}
              maxLength={100}
              onChange={(value) => list.set({ search: value })}
            />
            <SortMenu
              options={SORT.map((value) => ({ value, label: t(`admin.roles.sort.${value}`) }))}
              value={sort}
              onChange={(value) => list.set({ sort: value })}
            />
            <FilterMenu
              groups={groups}
              values={values}
              onApply={list.set}
              total={{
                key: ['roles', search],
                load: (next) =>
                  client.fetchQuery(
                    rolesQuery({ ...toFilter(search, next), page: 1, pageSize: 1 }),
                  ),
              }}
              show="admin.roles.show"
            />
          </SearchBar>
        </Toolbar>
        <FilterChips groups={groups} values={values} onChange={list.set} />
        <RecordList
          query={query}
          search={search}
          onClearFilters={() => list.set({ search: '', active: '', system: '' })}
        >
          {(roles) => (
            <ul className={styles.roles}>
              {roles.map((role) => (
                <RoleCard
                  key={role.id}
                  role={role}
                  permissions={permissions}
                  onOpen={() => list.open(role.id)}
                  onPoint={setPointed}
                />
              ))}
            </ul>
          )}
        </RecordList>
      </Card>
      <PermissionTable
        shown={query.data?.items.map(({ id }) => id)}
        pointed={pointed || list.opened}
      />
      <RoleDialog open={creating} onClose={() => setCreating(false)} />
      <RoleDrawer roleId={list.opened || undefined} onClose={() => list.open('')} />
    </>
  )
}
