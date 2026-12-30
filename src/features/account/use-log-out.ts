import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useToast } from '@/shared/toast/toast-context'
import { logOut } from './account-api'

/** Ends the session. A failure is shown as a toast that can try again. */
export function useLogOut(onLoggedOut?: () => void) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()

  const logout = useMutation({
    mutationFn: logOut,
    onSuccess: async () => {
      // Drops everything the previous user loaded, not only the profile.
      await queryClient.resetQueries()
      onLoggedOut?.()
    },
    onError: (error) =>
      toast.error(t('account.logout'), {
        error,
        action: { kind: 'retry', run: () => logout.mutate() },
      }),
  })
  return logout
}
