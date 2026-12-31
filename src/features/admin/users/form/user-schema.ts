import { z } from 'zod'
import { cleanReason, MIN_REASON } from '@/features/admin/forms/reason-text'
import { isPhone } from '@/shared/phone/phone'

/** Trims, joins runs of whitespace into one space and composes Vietnamese marks, as the server stores it. */
export const cleanText = (text: string) =>
  text.normalize('NFC').trim().split(/\s+/u).filter(Boolean).join(' ')

const CONTROL = /\p{Cc}/u

/** Letters of any script, with spaces, apostrophes, hyphens and dots between them. At least two letters. */
export const isPersonName = (text: string) => {
  const name = cleanText(text)
  return (
    !CONTROL.test(text) &&
    /^\p{L}[\p{L}\p{M} '\u2019.-]*$/u.test(name) &&
    (name.match(/\p{L}/gu) ?? []).length >= 2
  )
}

/** Letters, digits and a few separators, with at least one letter. */
export const isDepartment = (text: string) => {
  const name = cleanText(text)
  return !CONTROL.test(text) && /^[\p{L}\p{M}\p{Nd} &/.,()-]+$/u.test(name) && /\p{L}/u.test(name)
}

/** A code such as NV-001. Separators may sit between characters, never at either end. */
export const isCode = (text: string) =>
  /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/.test(text.trim())

/** Copied from the server rule. */
const EMAIL =
  /^(?=[^@]{1,64}@)[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])$/
export const isEmail = (text: string) => !CONTROL.test(text) && EMAIL.test(text.trim())

/** Characters no code may contain, employee or role, dropped while typing. */
export const NOT_CODE = /[^A-Za-z0-9._-]/g

export const LIMITS = { fullName: 150, employeeCode: 32, department: 100, email: 254 } as const

/** Empty, too long and malformed each get their own message, in that order. */
const field = (
  name: keyof typeof LIMITS,
  valid: (text: string) => boolean,
  clean = (t: string) => t.trim(),
) =>
  z.string().superRefine((text, context) => {
    const message = (kind: string) =>
      context.addIssue({ code: 'custom', message: `admin.users.errors.${name}${kind}` })
    if (text.trim() === '') message('Empty')
    else if (clean(text).length > LIMITS[name]) message('Long')
    else if (!valid(text)) message('')
  })

/** `email` is the address before editing. Changing it needs a reason. */
export const userSchema = (email?: string) =>
  z
    .object({
      fullName: field('fullName', isPersonName, cleanText),
      employeeCode: field('employeeCode', isCode),
      department: field('department', isDepartment, cleanText),
      email: field('email', isEmail),
      phoneNumber: z.string().refine(isPhone, { message: 'admin.users.errors.phoneNumber' }),
      roleIds: z.array(z.string()),
      isActive: z.boolean(),
      reason: z.string(),
    })
    .superRefine((values, context) => {
      if (email === undefined) {
        if (values.roleIds.length > 0) return
        context.addIssue({
          code: 'custom',
          path: ['roleIds'],
          message: 'admin.users.errors.roleIds',
        })
      } else if (
        emailChanged(email, values.email) &&
        cleanReason(values.reason).length < MIN_REASON
      ) {
        context.addIssue({ code: 'custom', path: ['reason'], message: 'admin.reason.short' })
      }
    })

export type UserFormValues = z.infer<ReturnType<typeof userSchema>>

export const emailChanged = (before: string, after: string) =>
  before.toLowerCase() !== after.trim().toLowerCase()
