import { IdcardOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router'
import { AccountMenu } from '@/features/account/account-menu'
import { LeaveGuardArea } from '@/features/admin/forms/leave-guard-area'
import { usersSummaryQuery } from '@/features/admin/users/users-api'
import { HeaderSlot } from '@/shared/header-slot'
import { can, profileQuery } from '@/shared/profile'
import { PageScrollbar } from '@/shared/page-scrollbar/page-scrollbar'
import { SoundButton } from '@/shared/sound/sound-button'
import { sectionsFor } from '@/app/sections'
import styles from './app-layout.module.css'
import { BackToTop } from './back-to-top'
import { QuickSearch } from './quick-search'
import { Sidebar } from './sidebar'

/** Below this width the sidebar starts collapsed. */
const NARROW_WIDTH = 1000
/** Below this width the open sidebar covers the page, as in app-layout.module.css. */
const PHONE_WIDTH = 640

export function AppLayout() {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = useState(() => window.innerWidth <= NARROW_WIDTH)
  const content = useRef<HTMLElement>(null)
  const { pathname, search } = useLocation()
  const page = new URLSearchParams(search).get('page')
  // Another page, or another page of a list, starts from its top.
  useEffect(() => {
    if (content.current) content.current.scrollTop = 0
  }, [pathname, page])

  const [searching, setSearching] = useState(false)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      setSearching(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const { data: profile } = useQuery(profileQuery)
  const { data: accounts } = useQuery({
    ...usersSummaryQuery(),
    enabled: can(profile, 'USER_MANAGE'),
  })
  const locked = accounts?.locked ?? 0
  const items = sectionsFor(profile).map(({ path, icon, label, group }) => ({
    path,
    icon,
    label: t(label),
    group: t(group),
    alert:
      path === '/system/users' && locked > 0
        ? { count: locked, label: t('menu.accounts.locked', { count: locked }) }
        : undefined,
  }))
  const me = {
    path: '/me',
    icon: <IdcardOutlined />,
    label: t('menu.me'),
    group: t('menu.users'),
  }
  const current = items.find(({ path }) => path === pathname)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const collapseOnPhone = () => {
    if (window.innerWidth <= PHONE_WIDTH) setCollapsed(true)
  }

  return (
    <div className={styles.shell} data-collapsed={collapsed}>
      <Sidebar
        items={items}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onNavigate={collapseOnPhone}
        onSearch={() => {
          collapseOnPhone()
          setSearching(true)
        }}
        footer={<AccountMenu collapsed={collapsed} />}
      />
      <div className={styles.page} onPointerDown={collapseOnPhone}>
        <header className={styles.header}>
          <span className={styles.crumbs}>
            {current ? (
              <>
                <span className={styles.parent}>{current.group}</span>
                <i aria-hidden>/</i>
                <b>{current.label}</b>
              </>
            ) : (
              <b>{t(pathname === '/me' ? 'menu.me' : 'app.name')}</b>
            )}
          </span>
          <div ref={setSlot} className={styles.slot} />
          <SoundButton />
        </header>
        <div className={styles.body}>
          <main ref={content} className={styles.content} tabIndex={-1}>
            <div>
              <LeaveGuardArea>
                <HeaderSlot value={slot}>
                  <Outlet />
                </HeaderSlot>
              </LeaveGuardArea>
            </div>
          </main>
          <PageScrollbar area={content} />
          <BackToTop area={content} />
        </div>
      </div>
      <QuickSearch open={searching} onClose={() => setSearching(false)} pages={[...items, me]} />
    </div>
  )
}
