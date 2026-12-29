import { HomeOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { AccountMenu } from '@/features/account/account-menu'
import { SoundButton } from '@/shared/sound/sound-button'
import styles from './app-layout.module.css'
import { Sidebar } from './sidebar'

/** Below this width the sidebar starts collapsed. */
const NARROW_WIDTH = 1000
/** Below this width the open sidebar covers the page, as in app-layout.module.css. */
const PHONE_WIDTH = 640

export function AppLayout() {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = useState(() => window.innerWidth <= NARROW_WIDTH)

  const items = [{ path: '/', icon: <HomeOutlined />, label: t('menu.home') }]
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
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
