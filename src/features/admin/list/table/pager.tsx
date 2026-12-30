import {
  LeftOutlined,
  RightOutlined,
  VerticalLeftOutlined,
  VerticalRightOutlined,
} from '@ant-design/icons'
import { Button, Input, Select } from 'antd'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './pager.module.css'
import { PAGE_SIZES, type ListParams } from '@/features/admin/list/use-list-params'

export function Pager({ list, total }: { list: ListParams; total: number }) {
  const { t } = useTranslation()
  const { page, pageSize, set } = list
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const go = (target: number) => {
    const next = Math.min(pages, Math.max(1, target))
    set({ page: next === 1 ? '' : String(next) })
  }
  const step = (
    label: string,
    icon: ReactNode,
    target: number,
    disabled: boolean,
    isEnd = false,
  ) => (
    <Button
      className={isEnd ? `${styles.step} ${styles.end}` : styles.step}
      icon={icon}
      aria-label={label}
      disabled={disabled}
      onClick={() => go(target)}
    />
  )

  // Everything is in sight already.
  if (total <= (PAGE_SIZES[0] ?? 0)) return null

  return (
    <nav className={styles.pager} aria-label={t('admin.pager.label')}>
      <span className={styles.size}>
        {t('admin.pager.perPage')}
        <Select
          className={styles.select}
          aria-label={t('admin.pager.perPage')}
          value={pageSize}
          options={PAGE_SIZES.map((value) => ({ value, label: value }))}
          onChange={(value) => set({ size: String(value) })}
        />
      </span>
      <span className={styles.range}>
        {t('admin.pager.range', {
          from: (page - 1) * pageSize + 1,
          to: Math.min(total, page * pageSize),
          total,
        })}
      </span>
      {pages > 1 && (
        <span className={styles.steps}>
          {step(t('admin.pager.first'), <VerticalRightOutlined aria-hidden />, 1, page <= 1, true)}
          {step(t('admin.pager.previous'), <LeftOutlined aria-hidden />, page - 1, page <= 1)}
          {/* The key brings the typed text back in line whenever the page changes. */}
          <PageNumber key={page} page={page} onGo={go} />
          <span className={styles.of}>{t('admin.pager.of', { pages })}</span>
          {step(t('admin.pager.next'), <RightOutlined aria-hidden />, page + 1, page >= pages)}
          {step(
            t('admin.pager.last'),
            <VerticalLeftOutlined aria-hidden />,
            pages,
            page >= pages,
            true,
          )}
        </span>
      )}
    </nav>
  )
}

function PageNumber({ page, onGo }: { page: number; onGo: (page: number) => void }) {
  const { t } = useTranslation()
  const [typed, setTyped] = useState(String(page))
  const submit = () => {
    const target = Number(typed)
    if (target && target !== page) onGo(target)
    setTyped(String(page))
  }

  return (
    <label className={styles.page}>
      {t('admin.pager.page')}
      <Input
        className={styles.number}
        inputMode="numeric"
        value={typed}
        onChange={(event) => setTyped(event.target.value.replace(/\D/g, ''))}
        onFocus={(event) => event.target.select()}
        onPressEnter={submit}
        onBlur={submit}
      />
    </label>
  )
}
