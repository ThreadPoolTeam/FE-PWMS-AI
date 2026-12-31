import { queryOptions } from '@tanstack/react-query'
import { http } from '@/shared/http'
import type { Profile } from '@/shared/profile'

export function updatePhone({ version }: Profile, phoneNumber: string): Promise<Profile> {
  return http<Profile>('/profile', {
    method: 'PUT',
    body: { version, phoneNumber: phoneNumber || null },
  })
}

export type PasswordChange = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function changePassword(body: PasswordChange): Promise<void> {
  return http<void>('/profile/password', { method: 'PUT', body })
}

export function uploadPicture(picture: Blob): Promise<void> {
  const body = new FormData()
  body.set('file', picture, 'avatar.jpg')
  return http<void>('/profile/avatar', { method: 'PUT', body })
}

export function removePicture(): Promise<void> {
  return http<void>('/profile/avatar', { method: 'DELETE' })
}

export type Session = {
  id: string
  createdAt: string
  ip: string | null
  userAgent: string | null
  isCurrent: boolean
}

export const sessionsQuery = queryOptions({
  queryKey: ['sessions'],
  queryFn: async ({ signal }) => {
    const { items } = await http<{ items: Session[] }>(
      '/profile/sessions?isActive=true&pageSize=200',
      { signal },
    )
    return items.toSorted((a, b) => Number(b.isCurrent) - Number(a.isCurrent))
  },
})

export function endSession(id: string): Promise<void> {
  return http<void>(`/profile/sessions/${id}`, { method: 'DELETE' })
}
