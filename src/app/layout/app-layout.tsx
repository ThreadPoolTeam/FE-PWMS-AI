import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router'
import { AccountMenu } from '@/features/account/account-menu'
import { profileQuery } from '@/shared/profile'
import { PageScrollbar } from '@/shared/page-scrollbar/page-scrollbar'
import { SoundButton } from '@/shared/sound/sound-button'
import { sectionsFor } from '@/app/sections'
import styles from './app-layout.module.css'
import { BackToTop } from './back-to-top'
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

  const { data: profile } = useQuery(profileQuery)
  const items = sectionsFor(profile).map(({ path, icon, label, group }) => ({
    path,
    icon,
    label: t(label),
    group: t(group),
  }))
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
        footer={<AccountMenu collapsed={collapsed} />}
      />
      <div className={styles.page} onPointerDown={collapseOnPhone}>
        <header className={styles.header}>
          <span className={styles.name}>{t('app.name')}</span>
          <SoundButton />
        </header>
        <div className={styles.body}>
          <main ref={content} className={styles.content} tabIndex={-1}>
            <div>
              <Outlet />
            </div>
          </main>
          <PageScrollbar area={content} />
          <BackToTop area={content} />
        </div>
      </div>
    </div>
  )
}
