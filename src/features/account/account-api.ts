import { queryOptions } from '@tanstack/react-query'
import { ApiError, http, resetCsrfToken } from '@/shared/http'

export type Credentials = { email: string; password: string; turnstileToken?: string }

type Session = { emailConfirmed: boolean }

const METHODS = ['EMAIL', 'APP', 'APP_SETUP'] as const
/** The password was right. A cookie remembers this login until it runs out. */
export type SecondStepInfo = { method: (typeof METHODS)[number]; expiresAt: string }

export async function logIn(credentials: Credentials): Promise<Session | SecondStepInfo> {
  try {
    const session = await http<Session>('/auth/login', { method: 'POST', body: credentials })
    resetCsrfToken()
    return session
  } catch (error) {
    const { code, method, expiresAt } = error instanceof ApiError ? error.problem : {}
    const known = METHODS.find((name) => name === method)
    if (code === 'MFA_REQUIRED' && known && expiresAt) return { method: known, expiresAt }
    throw error
  }
}

async function finishLogin<T extends Session>(path: string, body: object): Promise<T> {
  const session = await http<T>(path, { method: 'POST', body })
  resetCsrfToken()
  return session
}

/** Takes the code from the email or the app, or a recovery code. */
export const verifyLogin = (code: string, rememberDevice = false) =>
  finishLogin<Session>('/auth/login/verify', { code, rememberDevice })

export const resendLoginCode = () => http<void>('/auth/login/resend-code', { method: 'POST' })

export type AppSetup = { setupUri: string; secret: string }

export const startAppSetup = (code: string) =>
  http<AppSetup>('/auth/login/authenticator', { method: 'POST', body: { code } })

/** The recovery codes are never shown again. */
export const confirmApp = (code: string) =>
  finishLogin<Session & { recoveryCodes: string[] }>('/auth/login/authenticator/confirm', { code })

/** Succeeds even when no account uses this email, so nobody can probe for accounts. */
export function requestResetCode(email: string, turnstileToken?: string): Promise<void> {
  return http<void>('/auth/forgot-password', { method: 'POST', body: { email, turnstileToken } })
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
