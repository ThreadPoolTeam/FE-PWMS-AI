import { FilterOutlined } from '@ant-design/icons'
import { Popover } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { countOf, type FilterGroup, type FilterValues } from './filter-group'
import styles from './filter-menu.module.css'
import { FilterPanel } from './filter-panel'
import { BarButton } from '@/features/admin/filter/search-bar'

export type FilterMenuProps = {
  groups: FilterGroup[]
  values: FilterValues
  onApply: (values: FilterValues) => void
  /** How many would be left with these values, for the button that applies them. */
  total: { key: unknown[]; load: (values: FilterValues) => Promise<{ totalCount: number }> }
  /** Translation key of the button that applies, given `count`. */
  show: string
}

/** All conditions behind one button. Nothing changes until they are applied together. */
export function FilterMenu({ groups, values, onApply, total, show }: FilterMenuProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  /** Pressing the button also counts as pressing outside, which has closed the panel by then. */
  const wasOpen = useRef(false)
  const count = countOf(values)

  const close = () => {
    setOpen(false)
    button.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      {/* Lines up with the whole search box, because the panel is wider than the button. */}
      <Popover
        open={open}
        onOpenChange={setOpen}
        trigger="click"
        placement="bottomRight"
        align={{ overflow: { adjustX: false, adjustY: true, shiftX: true } }}
        arrow={false}
        destroyOnHidden
        classNames={{ root: styles.popover, container: styles.box }}
        content={
          <FilterPanel
            groups={groups}
            values={values}
            total={total}
            show={show}
            onCancel={close}
            onApply={(next) => {
              onApply(next)
              close()
            }}
          />
        }
      >
        <i className={styles.anchor} aria-hidden />
      </Popover>
      <BarButton
        ref={button}
        className={count > 0 ? styles.with : undefined}
        icon={
          count > 0 ? (
            <span className={styles.chosen}>
              <FilterOutlined aria-hidden />
              <b key={count} className={styles.count} data-motion="pop">
                {count}
              </b>
            </span>
          ) : (
            <FilterOutlined aria-hidden />
          )
        }
        label={count ? t('admin.filter.openWith', { count }) : t('admin.filter.open')}
        onPointerDown={() => (wasOpen.current = open)}
        onClick={(event) => setOpen(event.detail === 0 ? !open : !wasOpen.current)}
        aria-haspopup="dialog"
        aria-expanded={open}
      />
    </>
  )
}
