import {
  ArrowRightOutlined,
  CopyOutlined,
  EditOutlined,
  StopOutlined,
  UndoOutlined,
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection, SideDrawer } from '@/features/admin/details/side-drawer'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { Scene } from '@/features/admin/list/scene'
import { Skeleton } from '@/features/admin/list/skeleton'
import { usersQuery } from '@/features/admin/users/users-api'
import { can, profileQuery } from '@/shared/profile'
import { RoleDialog } from './role-dialog'
import styles from './role-drawer.module.css'
import { RoleState } from './role-list'
import { roleQuery, switchRole, type Role } from './roles-api'

export function RoleDrawer({ roleId, onClose }: { roleId?: string; onClose: () => void }) {
  const { t } = useTranslation()
  // Stays while the drawer slides away, so it does not empty on its way out.
  const [shownId, setShownId] = useState(roleId)
  if (roleId && roleId !== shownId) setShownId(roleId)
  const query = useQuery({ ...roleQuery(shownId ?? ''), enabled: roleId !== undefined })
  const { data: role } = query

  const [dialog, setDialog] = useState<'edit' | 'copy' | 'switch'>()
  const closeDialog = () => setDialog(undefined)
  const action = role?.isActive ? 'deactivate' : 'activate'
  const change = useChange({
    task: t(`admin.roles.actions.${action}.task`, { name: role?.name }),
    run: (values: { role: Role; reason: string }) => switchRole(values.role, action, values.reason),
    onDone: closeDialog,
  })

  return (
    <>
      <SideDrawer
        open={roleId !== undefined}
        title={role?.name ?? t('admin.roles.one')}
        onClose={onClose}
        footer={
          role && (
            <>
              {(!role.isSystem || !role.isActive) && (
                <Button
                  danger={role.isActive}
                  icon={role.isActive ? <StopOutlined aria-hidden /> : <UndoOutlined aria-hidden />}
                  aria-label={t(`admin.roles.actions.${action}.confirm`)}
                  title={t(`admin.roles.actions.${action}.confirm`)}
                  onClick={() => setDialog('switch')}
                />
              )}
              <span className={styles.space} />
              <Button icon={<CopyOutlined aria-hidden />} onClick={() => setDialog('copy')}>
                {t('admin.roles.copy')}
              </Button>
              <Button
                type="primary"
                icon={<EditOutlined aria-hidden />}
                onClick={() => setDialog('edit')}
              >
                {t('admin.edit')}
              </Button>
            </>
          )
        }
      >
        {query.isPending && <Skeleton rows={4} />}
        {query.isError && !role && (
          <Scene
            kind="failed"
            title={t('admin.failed.one')}
            description={t('admin.failed.server')}
            action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
          />
        )}
        {role && <Details role={role} />}
      </SideDrawer>
      {role && (
        <>
          <RoleDialog role={role} open={dialog === 'edit'} onClose={closeDialog} />
          <RoleDialog source={role} open={dialog === 'copy'} onClose={closeDialog} />
          <ReasonDialog
            open={dialog === 'switch'}
            title={t(`admin.roles.actions.${action}.title`, { name: role.name })}
            description={t(`admin.roles.actions.${action}.effect`)}
            confirm={t(`admin.roles.actions.${action}.confirm`)}
            reasons={`admin.roles.actions.${action}.reasons`}
            pending={change.isPending}
            onSubmit={(reason) => change.mutate({ role, reason })}
            onClose={closeDialog}
          />
        </>
      )}
    </>
  )
}

function Details({ role }: { role: Role }) {
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const { data: holders } = useQuery({
    ...usersQuery({ roleId: role.id, page: 1, pageSize: 1 }),
    enabled: can(profile, 'USER_MANAGE'),
  })

  return (
    <>
      <div>
        <RoleState role={role} />
        {role.description && <p className={styles.description}>{role.description}</p>}
      </div>
      <Facts
        items={[
          { label: t('admin.roles.code'), value: role.code },
          {
            label: t('admin.roles.kind'),
            value: t(role.isSystem ? 'admin.roles.system' : 'admin.roles.custom'),
          },
          ...(holders
            ? [
                {
                  label: t('admin.roles.holders'),
                  value: (
                    <Link className={styles.link} to={`/admin/users?role=${role.id}`}>
                      {t('admin.users.count', { count: holders.totalCount })}
                      <ArrowRightOutlined aria-hidden />
                    </Link>
                  ),
                },
              ]
            : []),
        ]}
      />
      <DrawerSection title={t('admin.roles.permissions')}>
        {role.permissions.length > 0 ? (
          <ul className={styles.permissions}>
            {role.permissions.map(({ id, name }) => (
              <li key={id}>{name}</li>
            ))}
          </ul>
        ) : (
          <p className={styles.description}>{t('admin.roles.noPermissionHint')}</p>
        )}
        <Link className={styles.link} to="/admin/roles?view=permissions">
          {t('admin.roles.changePermissions')}
          <ArrowRightOutlined aria-hidden />
        </Link>
      </DrawerSection>
    </>
  )
}
