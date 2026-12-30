import { DoubleLeftOutlined, SearchOutlined } from '@ant-design/icons'
import { Tooltip } from 'antd'
import { Fragment, type MouseEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import styles from './app-layout.module.css'
import { Brand } from './brand'

export type NavItem = {
  path: string
  icon: ReactNode
  label: string
  /** Heading shown above the first item of each group. */
  group?: string
  /** Something that needs attention there. */
  alert?: { count: number; label: string }
}

type SidebarProps = {
  items: NavItem[]
  collapsed: boolean
  onToggle: () => void
  onNavigate: () => void
  onSearch: () => void
  /** Above the button that collapses the sidebar. */
  extra?: ReactNode
  /** Shown at the very bottom. */
  footer: ReactNode
}

/** The black background spreads from where the item was pressed. */
function markPressPoint(event: MouseEvent<HTMLElement>) {
  if (event.detail === 0) return // Keyboard: keep the default point.
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--x', `${event.clientX - box.left}px`)
  event.currentTarget.style.setProperty('--y', `${event.clientY - box.top}px`)
}

export function Sidebar(props: SidebarProps) {
  const { items, collapsed, onToggle, onNavigate, onSearch, extra, footer } = props
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const toggleLabel = t(collapsed ? 'menu.expand' : 'menu.collapse')

  return (
    <aside className={styles.sidebar}>
      <Brand />
      <Tooltip title={collapsed ? t('quickSearch.open') : undefined} placement="right">
        <button
          type="button"
          className={styles.find}
          aria-label={t('quickSearch.open')}
          aria-keyshortcuts="Control+K"
          onClick={onSearch}
        >
          <SearchOutlined aria-hidden />
          <span className={styles.label}>{t('quickSearch.open')}</span>
          <kbd className={styles.label}>Ctrl K</kbd>
        </button>
      </Tooltip>
      <nav className={styles.nav} aria-label={t('menu.label')}>
        {items.map(({ path, icon, label, group, alert }, index) => (
          <Fragment key={path}>
            {group && group !== items[index - 1]?.group && (
              <span className={styles.group}>{group}</span>
            )}
            <Tooltip title={collapsed ? label : undefined} placement="right">
              <Link
                to={path}
                className={styles.item}
                aria-current={pathname === path ? 'page' : undefined}
                onClick={(event) => {
                  markPressPoint(event)
                  onNavigate()
                }}
              >
                <span aria-hidden>{icon}</span>
                <span className={styles.label}>{label}</span>
                {alert && (
                  <span className={styles.alert} title={alert.label}>
                    <span aria-hidden>{alert.count}</span>
                    <span className={styles.spoken}>{alert.label}</span>
                  </span>
                )}
              </Link>
            </Tooltip>
          </Fragment>
        ))}
      </nav>
      {extra}
      <Tooltip title={collapsed ? toggleLabel : undefined} placement="right">
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          onClick={onToggle}
        >
          <DoubleLeftOutlined aria-hidden />
          <span className={styles.label}>{t('menu.collapse')}</span>
        </button>
      </Tooltip>
      {footer}
    </aside>
  )
}
