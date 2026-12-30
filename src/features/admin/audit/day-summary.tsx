import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { warehouseDay } from '@/shared/date'
import { summaryQuery, type AuditSummary } from './audit-api'
import styles from './day-summary.module.css'

const total = ({ countsByAction }: AuditSummary) =>
  Object.values(countsByAction).reduce((sum, count) => sum + count, 0)

/** What each number counts, and the filters that list the same events below. */
const figures = [
  { key: 'all', read: total, filter: {} },
  {
    key: 'logins',
    read: (day: AuditSummary) => day.successfulLogins,
    filter: { what: 'LOGIN', result: 'success' },
  },
  { key: 'people', read: (day: AuditSummary) => day.usersLoggedIn, filter: null },
  {
    key: 'failures',
    read: (day: AuditSummary) => day.failedLogins,
    filter: { what: 'LOGIN', result: 'failure' },
  },
] as const

type DaySummaryProps = { onChoose: (day: string, filter: Record<string, string>) => void }

export function DaySummary({ onChoose }: DaySummaryProps) {
  const { t } = useTranslation()
  const [back, setBack] = useState(0)
  const day = warehouseDay(-back)
  const { data } = useQuery(summaryQuery(day))
  const { data: dayBefore } = useQuery(summaryQuery(warehouseDay(-back - 1)))

  const compare = (now: number, then: number) => {
    if (now === then) return t('admin.audit.summary.same')
    return t(now > then ? 'admin.audit.summary.more' : 'admin.audit.summary.fewer', {
      count: Math.abs(now - then),
    })
  }

  return (
    <section className={styles.summary} aria-label={t('admin.audit.summary.label')}>
      <header>
        <Button
          size="small"
          icon={<LeftOutlined aria-hidden />}
          aria-label={t('admin.audit.summary.previous')}
          onClick={() => setBack(back + 1)}
        />
        <Button
          size="small"
          icon={<RightOutlined aria-hidden />}
          aria-label={t('admin.audit.summary.next')}
          disabled={back === 0}
          onClick={() => setBack(back - 1)}
        />
        <output>
          {back === 0
            ? t('admin.audit.summary.today')
            : t('admin.audit.summary.day', { day: dayjs(day).format('DD/MM/YYYY') })}
        </output>
      </header>
      <div className={styles.figures}>
        {figures.map(({ key, read, filter }) => {
          const value = data && read(data)
          const content = (
            <>
              <span>{t(`admin.audit.summary.${key}`)}</span>
              <b data-alert={key === 'failures' && Boolean(value)}>
                {value?.toLocaleString('vi-VN') ?? '\u00A0'}
              </b>
              <small>
                {value !== undefined && dayBefore ? compare(value, read(dayBefore)) : '\u00A0'}
              </small>
            </>
          )
          return filter ? (
            <button key={key} type="button" onClick={() => onChoose(day, filter)}>
              {content}
            </button>
          ) : (
            <div key={key}>{content}</div>
          )
        })}
      </div>
    </section>
  )
}
