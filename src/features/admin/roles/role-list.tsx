import { useQuery } from '@tanstack/react-query'
import type { TableProps } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'
import { FilterBar, SearchFilter, SelectFilter } from '@/features/admin/list/filter-bar'
import { ListCard } from '@/features/admin/list/list-card'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { RoleDrawer } from './role-drawer'
import styles from './role-list.module.css'
import { rolesQuery, type Role } from './roles-api'

/** `yes`, `no` or nothing chosen. */
const toFlag = (value: string | undefined) => (value ? value === 'yes' : undefined)

export function RoleList({ list }: { list: ListParams }) {
  const { t } = useTranslation()
  const [opened, setOpened] = useState<string>()
  const [search, active, system] = ['search', 'active', 'system'].map(list.get)
  const query = useQuery(
    rolesQuery({
      search,
      isActive: toFlag(active),
      isSystem: toFlag(system),
      page: list.page,
      pageSize: list.pageSize,
    }),
  )

  const columns: TableProps<Role>['columns'] = [
    {
      title: t('admin.roles.one'),
      render: (_, role) => (
        <span className={styles.name}>
          <b>{role.name}</b>
          {role.description && <small>{role.description}</small>}
        </span>
      ),
    },
    {
      title: t('admin.roles.kind'),
      className: 'medium',
      render: (_, role) => t(role.isSystem ? 'admin.roles.system' : 'admin.roles.custom'),
    },
    {
      title: t('admin.roles.permissions'),
      className: 'medium',
      render: (_, role) =>
        role.permissions.length
          ? t('admin.roles.permissionCount', { count: role.permissions.length })
          : t('admin.roles.noPermission'),
    },
    {
      title: t('admin.roles.state'),
      render: (_, role) => <RoleState role={role} />,
    },
  ]

  return (
    <>
      <FilterBar>
        <SearchFilter
          hint={t('admin.roles.search')}
          value={search ?? ''}
          maxLength={100}
          onChange={(value) => list.set({ search: value })}
        />
        <SelectFilter
          label={t('admin.roles.state')}
          value={active ?? ''}
          options={[
            { value: 'yes', label: t('admin.roles.active') },
            { value: 'no', label: t('admin.roles.inactive') },
          ]}
          onChange={(value) => list.set({ active: value })}
        />
        <SelectFilter
          label={t('admin.roles.kind')}
          value={system ?? ''}
          options={[
            { value: 'yes', label: t('admin.roles.system') },
            { value: 'no', label: t('admin.roles.custom') },
          ]}
          onChange={(value) => list.set({ system: value })}
        />
      </FilterBar>
      <ListCard
        query={query}
        list={list}
        columns={columns}
        rowKey={(role) => role.id}
        onOpen={(role) => setOpened(role.id)}
        search={search}
        onClearFilters={() => list.set({ search: '', active: '', system: '' })}
      />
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
