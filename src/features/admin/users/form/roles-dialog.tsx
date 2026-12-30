import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Choices } from '@/features/admin/forms/choices'
import { Note } from '@/features/admin/forms/form-field'
import { applyPicks, type Picks } from '@/features/admin/forms/picks'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import { assignRoles, type User } from '@/features/admin/users/users-api'

type RolesDialogProps = { user: User; open: boolean; onClose: () => void }

export function RolesDialog({ user, open, onClose }: RolesDialogProps) {
  const { t } = useTranslation()
  const { data: roles } = useQuery(allRolesQuery)
  // Suspended roles cannot be assigned, so saving takes them away.
  const current = user.roles.filter(({ isActive }) => isActive).map(({ id }) => id)
  const [picks, setPicks] = useState<Picks>({})
  const value = applyPicks(current, picks)
  const close = () => {
    onClose()
    setPicks({})
  }

  const change = useChange({
    task: t('admin.users.changeRolesTask', { name: user.fullName }),
    run: (reason: string) => assignRoles(user, value, reason),
    onDone: close,
  })

  return (
    <ReasonDialog
      open={open}
      title={t('admin.users.changeRolesTitle', { name: user.fullName })}
      confirm={t('admin.users.changeRoles')}
      reasons="admin.users.rolesReasons"
      pending={change.isPending}
      ready={value.length > 0}
      edited={Object.keys(picks).length > 0}
      onSubmit={(reason) => change.mutate(reason)}
      onClose={close}
    >
      <div>
        <Choices
          label={t('admin.users.roles')}
          value={value}
          onChange={(_, id, on) => setPicks({ ...picks, [id]: on })}
          options={(roles?.items ?? [])
            .filter(({ isActive }) => isActive)
            .map(({ id, name }) => ({ value: id, label: name }))}
        />
        <Note
          id="roles-note"
          error={value.length === 0 ? t('admin.users.errors.roleIds') : undefined}
        />
      </div>
    </ReasonDialog>
  )
}
