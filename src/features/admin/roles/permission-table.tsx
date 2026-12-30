import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SaveBar } from '@/features/admin/forms/save-bar'
import { useChange } from '@/features/admin/forms/use-change'
import cardStyles from '@/features/admin/list/list-card.module.css'
import { Scene } from '@/features/admin/list/scene'
import { Skeleton } from '@/features/admin/list/skeleton'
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

/** Who may do what, all roles side by side. Nothing changes until it is saved. */
export function PermissionTable() {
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
      <section className={cardStyles.card}>
        <Scene
          kind="failed"
          title={t('admin.failed.title')}
          description={t('admin.failed.server')}
          action={{ label: t('admin.failed.retry'), run: () => void failed.refetch() }}
        />
      </section>
    )
  }
  if (!roles.data || !permissions.data) {
    return (
      <section className={cardStyles.card}>
        <Skeleton rows={4} />
      </section>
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
  const groups = [...new Set(permissions.data.map(({ group }) => group))]

  return (
    <>
      <section className={cardStyles.card}>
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
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t('admin.roles.permission')}</th>
                {roles.data.items.map((role) => (
                  <th key={role.id} scope="col">
                    {role.name}
                    {!role.isActive && <small>{t('admin.roles.inactive')}</small>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group}>
                  {groups.length > 1 && (
                    <tr className={styles.group}>
                      <th scope="rowgroup" colSpan={roles.data.items.length + 1}>
                        {group}
                      </th>
                    </tr>
                  )}
                  {permissions.data
                    .filter((permission) => permission.group === group)
                    .map((permission) => (
                      <tr key={permission.id}>
                        <th scope="row">{permission.name}</th>
                        {roles.data.items.map((role) => {
                          const on = permissionIdsOf(role, draft).includes(permission.id)
                          const was = role.permissions.some(({ id }) => id === permission.id)
                          const locked = isLocked(role, permission)
                          return (
                            <td key={role.id}>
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
      </section>
      <SaveBar
        changes={count}
        note={t('admin.roles.unsavedNote', { count, roles: changed.length })}
      >
        <Button disabled={save.isPending} onClick={() => setDraft({})}>
          {t('admin.discard')}
        </Button>
        <Button type="primary" loading={save.isPending} onClick={() => save.mutate(changed)}>
          {t('admin.save')}
        </Button>
      </SaveBar>
    </>
  )
}
