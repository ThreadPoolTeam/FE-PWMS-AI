import { useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useBeforeUnload, useBlocker, type Location } from 'react-router'
import { FitDialog } from './fit-dialog'
import { LeaveGuards, type LeaveScope } from './leave-guard'

const pageOf = ({ pathname, search }: Location) =>
  `${pathname} ${new URLSearchParams(search).get('tab') ?? ''}`

/** Holds the only blocker, because the router takes no more than one at a time. */
export function LeaveGuardArea({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const [guards, setGuards] = useState<{ scope: LeaveScope }[]>([])
  const add = useCallback((scope: LeaveScope) => {
    const guard = { scope }
    setGuards((all) => [...all, guard])
    return () => setGuards((all) => all.filter((one) => one !== guard))
  }, [])

  const inDialog = guards.some(({ scope }) => scope === 'dialog')
  // Filters and opened details also live in the address. Changing them loses nothing on a page, but
  // a dialog may close with the details it belongs to.
  const blocker = useBlocker(
    ({ currentLocation: from, nextLocation: to }) =>
      inDialog || (guards.length > 0 && pageOf(from) !== pageOf(to)),
  )
  // The browser asks in its own words when the tab is closed or loaded again.
  useBeforeUnload(
    useCallback(
      (event) => {
        if (guards.length > 0) event.preventDefault()
      },
      [guards],
    ),
  )

  return (
    <LeaveGuards value={add}>
      {children}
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
    </LeaveGuards>
  )
}
