import type { Tone } from '@/features/admin/details/status-tag'
import type { User, UserFilter } from './users-api'

export type UserState = 'active' | 'invited' | 'locked' | 'inactive'

/** The one state that matters most right now. */
export function stateOf(user: User): UserState {
  if (!user.isActive) return 'inactive'
  if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) return 'locked'
  return user.isActivated ? 'active' : 'invited'
}

export const stateTones: Record<UserState, Tone> = {
  active: 'success',
  invited: 'info',
  locked: 'error',
  inactive: 'neutral',
}

/** What the backend has to match so that `stateOf` gives the same answer. */
export const stateFilters: Record<UserState, Partial<UserFilter>> = {
  active: { isActive: true, isActivated: true, isLocked: false },
  invited: { isActive: true, isActivated: false, isLocked: false },
  locked: { isActive: true, isLocked: true },
  inactive: { isActive: false },
}

export const isUserState = (value: string): value is UserState => value in stateFilters
