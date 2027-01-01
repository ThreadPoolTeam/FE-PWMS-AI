import { queryOptions } from '@tanstack/react-query'
import { http, resetCsrfToken } from '@/shared/http'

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

/** Readable without a login, unlike the rest of the security settings. */
export const passwordPolicyQuery = queryOptions({
  queryKey: ['password-policy'],
  queryFn: ({ signal }) => http<{ minLength: number }>('/auth/password-policy', { signal }),
})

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
