import { queryOptions } from '@tanstack/react-query'
import { http } from '@/shared/http'

export type TrustedDevice = {
  id: string
  createdAt: string
  expiresAt: string
  userAgent: string | null
  isCurrent: boolean
}

export type TwoStep = {
  /** Empty when the login needs no second step. */
  method: 'EMAIL' | 'APP' | 'APP_SETUP' | null
  /** Only with the app. */
  recoveryCodesLeft: number | null
  /** Only with emailed codes. */
  devices: TrustedDevice[]
}

export const twoStepQuery = queryOptions({
  queryKey: ['two-step'],
  queryFn: ({ signal }) => http<TwoStep>('/auth/two-step', { signal }),
})

/** Without a device, all of them. */
export function forgetDevices(device?: TrustedDevice): Promise<void> {
  return http<void>(`/auth/two-step/devices${device ? `/${device.id}` : ''}`, { method: 'DELETE' })
}

export async function replaceRecoveryCodes(code: string): Promise<string[]> {
  const { recoveryCodes } = await http<{ recoveryCodes: string[] }>(
    '/auth/two-step/recovery-codes',
    { method: 'POST', body: { code } },
  )
  return recoveryCodes
}
