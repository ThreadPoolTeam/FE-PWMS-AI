import { useQuery } from '@tanstack/react-query'
import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SaveBar } from '@/features/admin/forms/save-bar'
import { useChange } from '@/features/admin/forms/use-change'
import { Card } from '@/features/admin/list/card'
import { Scene } from '@/features/admin/list/scene'
import { Skeleton } from '@/features/admin/list/skeleton'
import { Toolbar } from '@/features/admin/list/toolbar'
import { profileQuery } from '@/shared/profile'
import { countChanges, permissionIdsOf, type Draft } from './permission-draft'
import styles from './permission-table.module.css'
import {
  allRolesQuery,
  permissionsQuery,
  setPermissions,
  type PermissionView,
  type Role,
} from './roles-api'

type PermissionTableProps = {
  /** Roles to show, in this order. Changes to the others are kept. */
  shown: string[] | undefined
  /** The role that is pressed or pointed at elsewhere on the page. */
  pointed: string
}

/** Who may do what, all roles side by side. Nothing changes until it is saved. */
export function PermissionTable({ shown, pointed }: PermissionTableProps) {
  const { t } = useTranslation()
  const roles = useQuery(allRolesQuery)
  const permissions = useQuery(permissionsQuery)
  const { data: profile } = useQuery(profileQuery)
  const [draft, setDraft] = useState<Draft>({})

  const save = useChange({
    task: t('admin.roles.permissionsTask'),
    run: async (changed: Role[]) => {
      // One at a time: the backend takes one role per request and locks while it works.
      for (const role of changed) {
        // oxlint-disable-next-line no-await-in-loop
        await setPermissions(role, permissionIdsOf(role, draft))
      }
    },
    onDone: () => setDraft({}),
  })

  const failed = roles.isError ? roles : permissions
  if (failed.isError && !failed.data) {
    return (
      <Card>
        <Scene
          kind="failed"
          title={t('admin.failed.title')}
          description={t('admin.failed.server')}
          action={{ label: t('admin.failed.retry'), run: () => void failed.refetch() }}
        />
      </Card>
    )
  }
  if (!roles.data || !permissions.data) {
    return (
      <Card>
        <Skeleton rows={4} />
      </Card>
    )
  }

  const held = profile?.permissions ?? []
  /** The backend refuses changes that go beyond what the person holds. */
  const isLocked = (role: Role, permission: PermissionView) =>
    !held.includes(permission.code) ||
    role.permissions.some(({ code }) => !held.includes(code)) ||
    (role.code === 'SYSTEM_ADMIN' && role.permissions.some(({ id }) => id === permission.id))

  const toggle = (role: Role, id: string) => {
    const current = permissionIdsOf(role, draft)
    setDraft({
      ...draft,
      [role.id]: current.includes(id) ? current.filter((held) => held !== id) : [...current, id],
    })
  }
  const { count, roles: changed } = countChanges(roles.data.items, draft)
  const byId = new Map(roles.data.items.map((role) => [role.id, role]))
  const columns = shown ? shown.flatMap((id) => byId.get(id) ?? []) : roles.data.items
  const groups = [...new Set(permissions.data.map(({ group }) => group))]

  return (
    <>
      <Card label={t('admin.roles.table')}>
        <Toolbar>
          <div className={styles.about}>
            <h2>{t('admin.roles.table')}</h2>
            <p>{t('admin.roles.tableHint')}</p>
          </div>
          <div className={styles.legend} aria-hidden>
            <span>
              <i /> {t('admin.roles.denied')}
            </span>
            <span>
              <i data-on /> {t('admin.roles.granted')}
            </span>
            <span>
              <i data-on data-fixed /> {t('admin.roles.fixed')}
            </span>
            <span>
              <i data-on data-changed /> {t('admin.roles.unsaved')}
            </span>
          </div>
        </Toolbar>
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('admin.roles.permission')}</th>
                {columns.map((role) => (
                  <th
                    key={role.id}
                    scope="col"
                    style={{ width: `${66 / columns.length}%` }}
                    data-pointed={role.id === pointed}
                  >
                    {role.name}
                    <small>
                      {role.isActive
                        ? t('admin.roles.heldOf', {
                            count: permissionIdsOf(role, draft).length,
                            total: permissions.data.length,
                          })
                        : t('admin.roles.inactive')}
                    </small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group}>
                  {groups.length > 1 && (
                    <tr className={styles.group}>
                      <th scope="rowgroup" colSpan={columns.length + 1}>
                        {group}
                      </th>
                    </tr>
                  )}
                  {permissions.data
                    .filter((permission) => permission.group === group)
                    .map((permission) => (
                      <tr key={permission.id}>
                        <th scope="row">
                          {permission.name}
                          <small>
                            {t(`admin.roles.about.${permission.code}`, { defaultValue: '' })}
                          </small>
                        </th>
                        {columns.map((role) => {
                          const on = permissionIdsOf(role, draft).includes(permission.id)
                          const was = role.permissions.some(({ id }) => id === permission.id)
                          const locked = isLocked(role, permission)
                          return (
                            <td key={role.id} data-pointed={role.id === pointed}>
                              <label
                                className={styles.cell}
                                title={locked ? t('admin.roles.locked') : undefined}
                              >
                                <input
                                  type="checkbox"
                                  aria-label={`${role.name}: ${permission.name}`}
                                  checked={on}
                                  disabled={locked || save.isPending}
                                  onChange={() => toggle(role, permission.id)}
                                />
                                <i
                                  data-on={on || undefined}
                                  data-changed={on !== was || undefined}
                                />
                              </label>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <SaveBar
        changes={count}
        note={t('admin.roles.unsavedNote', { count, roles: changed.length })}
        pending={save.isPending}
        onDiscard={() => setDraft({})}
        onSave={() => save.mutate(changed)}
      />
    </>
  )
}
