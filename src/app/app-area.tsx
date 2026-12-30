import { useQuery } from '@tanstack/react-query'
import { useLocation } from 'react-router'
import { AppLayout } from '@/app/layout/app-layout'
import { ForbiddenPage, StatusPage } from '@/app/status-pages/status-pages'
import { ApiError } from '@/shared/http'
import { can, profileQuery } from '@/shared/profile'
import { sections } from './sections'

/** The frame around every working page. Error pages take its place, they never sit inside it. */
export function AppArea() {
  const { pathname } = useLocation()
  const { data: profile, error, isPending } = useQuery(profileQuery)

  if (isPending) return null
  if (!profile) {
    return error instanceof ApiError ? (
      <StatusPage status={error.status} requestId={error.problem.traceId} />
    ) : (
      <StatusPage status="offline" />
    )
  }
  const section = sections.find(({ path }) => path === pathname)
  if (section && !can(profile, section.permission)) return <ForbiddenPage />
  return <AppLayout />
}
