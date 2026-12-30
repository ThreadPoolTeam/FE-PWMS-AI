import { DoubleLeftOutlined } from '@ant-design/icons'
import { Tooltip } from 'antd'
import { Fragment, type MouseEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import styles from './app-layout.module.css'

export type NavItem = {
  path: string
  icon: ReactNode
  label: string
  /** Heading shown above the first item of each group. */
  group?: string
}

type SidebarProps = {
  items: NavItem[]
  collapsed: boolean
  onToggle: () => void
  onNavigate: () => void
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

export function Sidebar({ items, collapsed, onToggle, onNavigate, footer }: SidebarProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const toggleLabel = t(collapsed ? 'menu.expand' : 'menu.collapse')

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav} aria-label={t('menu.label')}>
        {items.map(({ path, icon, label, group }, index) => (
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
              </Link>
            </Tooltip>
          </Fragment>
        ))}
      </nav>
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
