import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Rolling } from '@/shared/rolling/rolling'
import styles from './quick-tabs.module.css'

export type QuickTab = { value: string; label: string; count?: number; urgent?: boolean }

type QuickTabsProps = {
  label: string
  tabs: QuickTab[]
  /** Nothing is pressed when no tab has this value. */
  value: string
  onChange: (value: string) => void
}

/** The one filter people use all day, one press away. */
export function QuickTabs({ label, tabs, value, onChange }: QuickTabsProps) {
  const { t } = useTranslation()
  const box = useRef<HTMLFieldSetElement>(null)

  // The gray piece slides to the pressed tab, and follows when a count makes a tab wider.
  useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    const place = () => {
      const pressed = element.querySelector<HTMLElement>('[aria-pressed=true]')
      element.toggleAttribute('data-placed', pressed !== null)
      if (!pressed) return
      element.style.setProperty('--left', `${pressed.offsetLeft}px`)
      element.style.setProperty('--width', `${pressed.offsetWidth}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    for (const tab of element.children) observer.observe(tab)
    return () => observer.disconnect()
  }, [value, tabs.length])

  return (
    <fieldset ref={box} data-quick-tabs className={styles.tabs} aria-label={label}>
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
            <small data-urgent={Boolean(tab.urgent && tab.count)}>
              <Rolling text={String(tab.count)} />
            </small>
          )}
        </button>
      ))}
    </fieldset>
  )
}
