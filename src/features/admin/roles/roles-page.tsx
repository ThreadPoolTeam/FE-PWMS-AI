import { AppstoreOutlined, KeyOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterChips } from '@/features/admin/filter/conditions/filter-chips'
import {
  toFlag,
  type FilterGroup,
  type FilterValues,
} from '@/features/admin/filter/conditions/filter-group'
import { FilterMenu } from '@/features/admin/filter/conditions/filter-menu'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { SaveBar } from '@/features/admin/forms/save-bar'
import { Card } from '@/features/admin/list/card'
import { PageHeader } from '@/features/admin/list/page-header'
import { QuickTabs } from '@/features/admin/list/quick-tabs'
import { RecordList } from '@/features/admin/list/table/record-list'
import { Scene } from '@/features/admin/list/states/scene'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useListParams } from '@/features/admin/list/use-list-params'
import { PermissionMatrix } from './permission-matrix'
import { RoleDialog } from './role-dialog'
import { RoleDrawer } from './role-drawer'
import { allRolesQuery, permissionsQuery, rolesQuery } from './roles-api'
import { usePermissionDraft } from './use-permission-draft'

const SORT = ['code', 'name', '-name', '-memberCount'] as const
/** The largest page the backend gives. The table needs every role at once. */
const EVERY = { page: 1, pageSize: 200 }

const toFilter = (search: string, state: string, { kind, permission }: FilterValues) => ({
  search,
  isActive: toFlag(state ? [state] : [], 'active'),
  isSystem: toFlag(kind, 'system'),
  permissionId: permission,
})

export function RolesPage() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const list = useListParams()
  const [creating, setCreating] = useState(false)
  const search = list.get('search')
  const sort = list.get('sort')
  const state = list.get('state')
  const values = { kind: list.all('kind'), permission: list.all('permission') }
  const { data: all } = useQuery(allRolesQuery)
  const query = useQuery(rolesQuery({ ...toFilter(search, state, values), sort, ...EVERY }))
  const permissions = useQuery(permissionsQuery)
  const permissionDraft = usePermissionDraft(all?.items ?? [])
  const { changes, pending } = permissionDraft
  const active = all?.items.filter(({ isActive }) => isActive).length

  const groups: FilterGroup[] = [
    {
      name: 'permission',
      label: t('admin.roles.permission'),
      icon: <KeyOutlined aria-hidden />,
      sections: [
        { options: permissions.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [] },
      ],
    },
    {
      name: 'kind',
      label: t('admin.roles.kind'),
      icon: <AppstoreOutlined aria-hidden />,
      sections: [
        {
          options: (['system', 'custom'] as const).map((value) => ({
            value,
            label: t(`admin.roles.${value}`),
          })),
        },
      ],
    },
  ]

  return (
    <>
      <PageHeader
        title={t('menu.roles')}
        icon={<TeamOutlined />}
        note={
          all &&
          t('admin.roles.overview', {
            count: all.totalCount,
            permissions: permissions.data?.length ?? 0,
          })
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
          <QuickTabs
            label={t('admin.roles.state')}
            value={state}
            onChange={(value) => list.set({ state: value })}
            tabs={[
              { value: '', label: t('admin.roles.anyState'), count: all?.totalCount },
              { value: 'active', label: t('admin.roles.active'), count: active },
              {
                value: 'inactive',
                label: t('admin.roles.inactive'),
                count: all && all.totalCount - (active ?? 0),
              },
            ]}
          />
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
                key: ['roles', search, state],
                load: (next) =>
                  client.fetchQuery(
                    rolesQuery({ ...toFilter(search, state, next), page: 1, pageSize: 1 }),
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
          onClearFilters={() => list.set({ search: '', state: '', kind: [], permission: [] })}
        >
          {(roles) => {
            if (permissions.data) {
              return (
                <PermissionMatrix
                  roles={roles}
                  permissions={permissions.data}
                  draft={permissionDraft.draft}
                  pending={pending}
                  onToggle={permissionDraft.toggle}
                  openedId={list.opened}
                  onOpen={(role) => list.open(role.id)}
                />
              )
            }
            if (permissions.isPending) return <Skeleton rows={4} />
            return (
              <Scene
                kind="failed"
                title={t('admin.failed.title')}
                description={t('admin.failed.server')}
                action={{
                  label: t('admin.failed.retry'),
                  run: () => void permissions.refetch(),
                }}
              />
            )
          }}
        </RecordList>
      </Card>
      <SaveBar
        changes={changes.count}
        note={t('admin.roles.unsavedNote', { count: changes.count, roles: changes.roles.length })}
        pending={pending}
        onDiscard={permissionDraft.clear}
        onSave={permissionDraft.save}
      />
      <RoleDialog open={creating} onClose={() => setCreating(false)} />
      <RoleDrawer roleId={list.opened || undefined} onClose={() => list.open('')} />
    </>
  )
}
