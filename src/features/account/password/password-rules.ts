import { z } from 'zod'

export type PasswordRule = { key: 'length' | 'mix' | 'email'; met: (password: string) => boolean }

/** The least an administrator can ask for. Used until the backend says what is asked now. */
export const MIN_LENGTH = 10
/** The backend ignores shorter names, which would rule out almost every password. */
const MIN_NAME_LENGTH = 4

/** Mirrors SecurityPolicy.AcceptsPassword in the backend, to show progress while typing. */
export function passwordRules(email?: string, minLength = MIN_LENGTH): PasswordRule[] {
  const name = email?.split('@')[0]?.toLowerCase() ?? ''
  const rules: PasswordRule[] = [
    { key: 'length', met: (password) => password.length >= minLength },
    { key: 'mix', met: (password) => /\p{L}/u.test(password) && /\p{Nd}/u.test(password) },
  ]
  if (name.length >= MIN_NAME_LENGTH) {
    rules.push({
      key: 'email',
      met: (password) => password !== '' && !password.normalize().toLowerCase().includes(name),
    })
  }
  return rules
}

export const passwordSchema = (rules: PasswordRule[]) => {
  const newPassword = z
    .string()
    .max(128, 'newPassword.tooLong')
    .refine((password) => rules.every((rule) => rule.met(password)), 'newPassword.weak')

  return z.object({ newPassword, confirmPassword: z.string() }).refine(
    // The field above comes first: a password that is not right yet is not worth repeating.
    (values) =>
      values.newPassword === values.confirmPassword ||
      !newPassword.safeParse(values.newPassword).success,
    { path: ['confirmPassword'], message: 'newPassword.different' },
  )
}
