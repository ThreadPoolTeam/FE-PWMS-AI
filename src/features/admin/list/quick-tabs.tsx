import { useTranslation } from 'react-i18next'
import styles from './quick-tabs.module.css'

export type QuickTab = { value: string; label: string; count?: number; urgent?: boolean }

type QuickTabsProps = {
  label: string
  tabs: QuickTab[]
  value: string
  onChange: (value: string) => void
}

/** The one filter people use all day, one press away. */
export function QuickTabs({ label, tabs, value, onChange }: QuickTabsProps) {
  const { t } = useTranslation()
  return (
    <fieldset data-quick-tabs className={styles.tabs} aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          aria-label={
            tab.count === undefined
              ? undefined
              : t('admin.tabWithCount', { name: tab.label, count: tab.count })
          }
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
          {tab.count !== undefined && (
            <small data-urgent={Boolean(tab.urgent && tab.count)}>{tab.count}</small>
          )}
        </button>
      ))}
    </fieldset>
  )
}
