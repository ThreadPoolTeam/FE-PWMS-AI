import { createContext, use, useEffect } from 'react'

/** `page` lets filters and opened details change, `dialog` holds back every move. */
export type LeaveScope = 'page' | 'dialog'

/** Adds one guard and returns how to take it away again. */
export const LeaveGuards = createContext<(scope: LeaveScope) => () => void>(() => () => {})

/** Asks before unsaved changes are lost to another page, the back button or a reload. */
export function useLeaveGuard(active: boolean, scope: LeaveScope) {
  const add = use(LeaveGuards)
  useEffect(() => (active ? add(scope) : undefined), [active, add, scope])
}
