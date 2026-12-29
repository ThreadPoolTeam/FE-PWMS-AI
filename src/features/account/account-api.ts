import { http, resetCsrfToken } from '@/shared/http'

export type Profile = {
  fullName: string
  roles: { id: string; name: string; isActive: boolean }[]
}

export function getProfile(signal: AbortSignal): Promise<Profile> {
  return http<Profile>('/profile', { signal })
}

export async function logOut(): Promise<void> {
  await http<void>('/auth/logout', { method: 'POST' })
  resetCsrfToken()
}
