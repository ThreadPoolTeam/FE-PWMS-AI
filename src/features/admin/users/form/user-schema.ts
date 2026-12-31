import { z } from 'zod'
import { cleanReason, MIN_REASON } from '@/features/admin/forms/reason-text'

const text = (max: number, message: string) => z.string().trim().min(1, message).max(max, message)

/** Same shapes as the backend, which has the last word. */
const EMAIL = /^[^\s@]{1,64}@([a-z0-9-]+\.)+[a-z][a-z0-9-]+$/i
const PHONE = /^(0\d{9,10}|\+[1-9]\d{7,14})$/

/** Spaces, hyphens and parentheses do not count. Left empty is fine. */
export const isPhone = (value: string) =>
  value.trim() === '' || PHONE.test(value.replace(/[\s()-]/g, ''))
const CODE = /^[A-Za-z0-9._-]{1,32}$/

/** `email` is the address before editing. Changing it needs a reason. */
export const userSchema = (email?: string) =>
  z
    .object({
      fullName: text(150, 'admin.users.errors.fullName'),
      employeeCode: z.string().trim().regex(CODE, 'admin.users.errors.employeeCode'),
      department: text(100, 'admin.users.errors.department'),
      email: z.string().trim().max(254).regex(EMAIL, 'admin.users.errors.email'),
      phoneNumber: z.string().trim().refine(isPhone, { message: 'admin.users.errors.phoneNumber' }),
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
