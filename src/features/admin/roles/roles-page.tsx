import { PlusOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, Segmented } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/features/admin/list/page-header'
import { useListParams } from '@/features/admin/list/use-list-params'
import { PermissionTable } from './permission-table'
import { RoleDialog } from './role-dialog'
import { RoleList } from './role-list'
import { allRolesQuery } from './roles-api'
import styles from './roles-page.module.css'

export function RolesPage() {
  const { t } = useTranslation()
  const list = useListParams()
  const [creating, setCreating] = useState(false)
  const { data: roles } = useQuery(allRolesQuery)
  const view = list.get('view') === 'permissions' ? 'permissions' : 'list'

  return (
    <>
      <PageHeader
        title={t('menu.roles')}
        note={roles && t('admin.roles.count', { count: roles.totalCount })}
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
      <Segmented
        className={styles.views}
        aria-label={t('admin.roles.view')}
        value={view}
        options={[
          { value: 'list', label: t('admin.roles.views.list') },
          { value: 'permissions', label: t('admin.roles.views.permissions') },
        ]}
        onChange={(value) => list.set({ view: value === 'list' ? '' : value })}
      />
      {view === 'list' ? <RoleList list={list} /> : <PermissionTable />}
      <RoleDialog open={creating} onClose={() => setCreating(false)} />
    </>
  )
}
