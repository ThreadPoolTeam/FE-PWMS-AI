import { queryOptions } from '@tanstack/react-query'
import { http, resetCsrfToken } from '@/shared/http'

export type Profile = {
  fullName: string
  /** False after an administrator changed the email. Most of the API stays closed until then. */
  emailConfirmed: boolean
  roles: { id: string; name: string; isActive: boolean }[]
}

export function getProfile(signal: AbortSignal): Promise<Profile> {
  return http<Profile>('/profile', { signal })
}

export const profileQuery = queryOptions({
  queryKey: ['profile'],
  queryFn: ({ signal }) => getProfile(signal),
  staleTime: Infinity,
})

export type Credentials = { email: string; password: string }

export async function logIn(credentials: Credentials): Promise<{ emailConfirmed: boolean }> {
  const session = await http<{ emailConfirmed: boolean }>('/auth/login', {
    method: 'POST',
    body: credentials,
  })
  resetCsrfToken()
  return session
}

/** Succeeds even when no account uses this email, so nobody can probe for accounts. */
export function requestResetCode(email: string): Promise<void> {
  return http<void>('/auth/forgot-password', { method: 'POST', body: { email } })
}

export async function checkResetCode(email: string, otp: string): Promise<string> {
  const { resetToken } = await http<{ resetToken: string }>('/auth/forgot-password/verify-otp', {
    method: 'POST',
    body: { email, otp },
  })
  return resetToken
}

export type NewPassword = { resetToken: string; newPassword: string; confirmPassword: string }

/** Used after a reset code and for the first password from the invitation email. */
export function setPassword(body: NewPassword): Promise<void> {
  return http<void>('/auth/reset-password', { method: 'POST', body })
}

export function sendEmailCode(): Promise<void> {
  return http<void>('/auth/email-verification/send', { method: 'POST' })
}

export function confirmEmail(otp: string): Promise<void> {
  return http<void>('/auth/email-verification/confirm', { method: 'POST', body: { otp } })
}

export async function logOut(): Promise<void> {
  await http<void>('/auth/logout', { method: 'POST' })
  resetCsrfToken()
}
