import { queryOptions } from '@tanstack/react-query'
import { http, serverNow } from '@/shared/http'

type SessionView = { isCurrent: boolean; expiresAt: string; idleExpiresAt: string | null }

export type SessionEnd = {
  endsAt: number
  warnSeconds: number
  extendable: boolean
}

const WARN_SECONDS = 120

function readEnd({ expiresAt, idleExpiresAt }: SessionView): SessionEnd {
  const last = Date.parse(expiresAt)
  const idle = idleExpiresAt ? Date.parse(idleExpiresAt) : last
  const endsAt = Math.min(idle, last)
  const warnSeconds = Math.min(WARN_SECONDS, (endsAt - serverNow()) / 1000 / 3)
  return { endsAt, warnSeconds, extendable: idle < last }
}

export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: async ({ signal }) => {
    const { items } = await http<{ items: SessionView[] }>(
      '/profile/sessions?isActive=true&pageSize=200',
      { signal },
    )
    const current = items.find(({ isCurrent }) => isCurrent)
    return current ? readEnd(current) : null
  },
  // Refetching on a timer would keep an unattended session alive.
  staleTime: Infinity,
  gcTime: 0,
})
