import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useChange } from '@/features/admin/forms/use-change'
import { countChanges, permissionIdsOf, type Draft } from './permission-draft'
import { setPermissions, type Role } from './roles-api'

/** Changes of the whole table until they are saved. Filtering the roles does not lose them. */
export function usePermissionDraft(roles: Role[]) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<Draft>({})
  const changes = countChanges(roles, draft)
  const clear = () => setDraft({})

  const save = useChange({
    task: t('admin.roles.permissionsTask'),
    run: async (changed: Role[]) => {
      // One at a time: the backend takes one role per request and locks while it works.
      for (const role of changed) {
        // oxlint-disable-next-line no-await-in-loop
        await setPermissions(role, permissionIdsOf(role, draft))
      }
    },
    onDone: clear,
  })

  return {
    draft,
    changes,
    clear,
    toggle: (role: Role, id: string) => {
      const current = permissionIdsOf(role, draft)
      setDraft({
        ...draft,
        [role.id]: current.includes(id) ? current.filter((held) => held !== id) : [...current, id],
      })
    },
    save: () => save.mutate(changes.roles),
    pending: save.isPending,
  }
}
