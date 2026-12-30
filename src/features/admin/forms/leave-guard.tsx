import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useBeforeUnload, useBlocker } from 'react-router'
import { FitDialog } from './fit-dialog'

/** Asks before unsaved changes are lost. Render it only while there are some. */
export function LeaveGuard() {
  const { t } = useTranslation()
  // Filters and opened details also live in the address, and changing them loses nothing.
  const blocker = useBlocker(({ currentLocation: from, nextLocation: to }) => {
    const tab = (search: string) => new URLSearchParams(search).get('tab')
    return from.pathname !== to.pathname || tab(from.search) !== tab(to.search)
  })
  // The browser asks in its own words when the tab is closed or loaded again.
  useBeforeUnload(useCallback((event) => event.preventDefault(), []))

  return (
    <FitDialog
      open={blocker.state === 'blocked'}
      title={t('admin.leave.title')}
      description={t('admin.leave.description')}
      confirm={t('admin.leave.confirm')}
      cancel={t('admin.leave.stay')}
      pending={false}
      onSubmit={() => blocker.proceed?.()}
      onClose={() => blocker.reset?.()}
    />
  )
}
