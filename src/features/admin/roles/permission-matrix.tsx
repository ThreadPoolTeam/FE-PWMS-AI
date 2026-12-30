import { RightOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PeopleStack } from '@/features/admin/details/people/people-stack'
import { StatusTag } from '@/features/admin/details/status-tag'
import { profileQuery } from '@/shared/profile'
import { Rolling } from '@/shared/rolling/rolling'
import { Tick } from '@/shared/tick/tick'
import { permissionIdsOf, type Draft } from './permission-draft'
import styles from './permission-matrix.module.css'
import type { PermissionView, Role } from './roles-api'

type PermissionMatrixProps = {
  roles: Role[]
  permissions: PermissionView[]
  draft: Draft
  /** While saving, nothing can be changed. */
  pending: boolean
  onToggle: (role: Role, permissionId: string) => void
  openedId: string
  onOpen: (role: Role) => void
}

/** Roles side by side: who holds each one in the heading, what it may do below. */
export function PermissionMatrix(props: PermissionMatrixProps) {
  const { roles, permissions, draft, pending, onToggle, openedId, onOpen } = props
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const [pointed, setPointed] = useState('')
  const held = profile?.permissions ?? []
  const groups = [...new Set(permissions.map(({ group }) => group))]
  const isLit = ({ id }: Role) => id === pointed || id === openedId

  /** The backend refuses changes that go beyond what the person holds. */
  const isLocked = (role: Role, permission: PermissionView) =>
    !held.includes(permission.code) ||
    role.permissions.some(({ code }) => !held.includes(code)) ||
    (role.code === 'SYSTEM_ADMIN' && role.permissions.some(({ id }) => id === permission.id))

  return (
    <>
      <div className={styles.scroll}>
        <table className={styles.table} onPointerLeave={() => setPointed('')}>
          <thead>
            <tr>
              <th scope="col">
                {t('admin.roles.permission')}
                <small>{t('admin.roles.tableHint')}</small>
              </th>
              {roles.map((role) => (
                <th
                  key={role.id}
                  scope="col"
                  aria-label={role.name}
                  style={{ width: `${76 / roles.length}%` }}
                  data-lit={isLit(role)}
                  onPointerEnter={() => setPointed(role.id)}
                >
                  <button
                    type="button"
                    className={styles.role}
                    data-off={!role.isActive}
                    title={t('admin.roles.open', { name: role.name })}
                    onClick={() => onOpen(role)}
                  >
                    <span className={styles.name}>
                      <b>{role.name}</b>
                      <RightOutlined aria-hidden />
                    </span>
                    {role.isActive ? (
                      <PeopleStack
                        people={role.members ?? []}
                        total={role.memberCount ?? 0}
                        shown={2}
                      />
                    ) : (
                      <StatusTag tone="neutral">{t('admin.roles.inactive')}</StatusTag>
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group}>
                {groups.length > 1 && (
                  <tr className={styles.group}>
                    <th scope="rowgroup" colSpan={roles.length + 1}>
                      {group}
                    </th>
                  </tr>
                )}
                {permissions
                  .filter((permission) => permission.group === group)
                  .map((permission, row) => (
                    <tr
                      key={permission.id}
                      data-motion="rise"
                      style={{ '--order': Math.min(row, 12) + 3 }}
                    >
                      <th scope="row">
                        {permission.name}
                        <small>
                          {t(`admin.roles.about.${permission.code}`, { defaultValue: '' })}
                        </small>
                      </th>
                      {roles.map((role) => {
                        const on = permissionIdsOf(role, draft).includes(permission.id)
                        const was = role.permissions.some(({ id }) => id === permission.id)
                        const locked = isLocked(role, permission)
                        return (
                          <td
                            key={role.id}
                            data-lit={isLit(role)}
                            onPointerEnter={() => setPointed(role.id)}
                          >
                            <label
                              className={styles.cell}
                              data-on={on}
                              data-changed={on !== was}
                              title={locked ? t('admin.roles.locked') : undefined}
                            >
                              <input
                                type="checkbox"
                                aria-label={`${role.name}: ${permission.name}`}
                                checked={on}
                                disabled={locked || pending}
                                onChange={() => onToggle(role, permission.id)}
                              />
                              <Tick on={on} />
                            </label>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{t('admin.roles.total')}</th>
              {roles.map((role) => (
                <td key={role.id} data-lit={isLit(role)}>
                  <Rolling
                    text={t('admin.roles.heldOf', {
                      count: permissionIdsOf(role, draft).length,
                      total: permissions.length,
                    })}
                  />
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <div className={styles.legend} aria-hidden>
        <span>
          <Tick on /> {t('admin.roles.granted')}
        </span>
        <span>
          <Tick on={false} /> {t('admin.roles.denied')}
        </span>
        <span data-fixed>
          <Tick on /> {t('admin.roles.fixed')}
        </span>
        <span data-changed>
          <Tick on /> {t('admin.roles.unsaved')}
        </span>
      </div>
    </>
  )
}
