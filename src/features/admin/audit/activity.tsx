import { useQuery } from '@tanstack/react-query'
import { Segmented, Tooltip } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardTitle } from '@/features/admin/list/card'
import { Rolling } from '@/shared/rolling/rolling'
import { formatTime, warehouseDay } from '@/shared/date'
import styles from './activity.module.css'
import { daysQuery, summaryQuery, type AuditDay, type AuditSummary } from './audit-api'

const PERIODS = [7, 14, 30]

type ActivityProps = {
  /** The one day the list below is limited to. Empty for no day or several. */
  day: string
  /** Lists one day below. Empty goes back to every day. */
  onChoose: (day: string, filter?: Record<string, string>) => void
}

/** How busy each day was, and the figures of the chosen one. */
export function Activity({ day, onChoose }: ActivityProps) {
  const { t } = useTranslation()
  const [period, setPeriod] = useState(14)
  const today = warehouseDay()
  const { data: days, dataUpdatedAt } = useQuery(daysQuery(warehouseDay(1 - period), today))

  return (
    <Card label={t('admin.audit.activity.title')}>
      <div className={styles.activity}>
        <div className={styles.chart}>
          <header>
            <CardTitle>{t('admin.audit.activity.title')}</CardTitle>
            <Segmented
              size="small"
              aria-label={t('admin.audit.activity.period')}
              value={period}
              options={PERIODS.map((value) => ({
                value,
                label: t('admin.audit.activity.days', { count: value }),
              }))}
              onChange={setPeriod}
            />
          </header>
          <Columns days={days ?? []} chosen={day} onChoose={(one) => onChoose(one)} />
          <footer>
            <span>
              <i /> {t('admin.audit.succeeded')}
            </span>
            <span>
              <i data-failed /> {t('admin.audit.failed')}
            </span>
            <small>
              {dataUpdatedAt > 0 &&
                t('admin.audit.activity.updated', {
                  time: formatTime(new Date(dataUpdatedAt).toISOString()),
                })}
            </small>
          </footer>
        </div>
        <Figures day={day || today} onChoose={onChoose} />
      </div>
    </Card>
  )
}

type ColumnsProps = { days: AuditDay[]; chosen: string; onChoose: (day: string) => void }

function Columns({ days, chosen, onChoose }: ColumnsProps) {
  const { t } = useTranslation()
  const most = Math.max(4, ...days.map(({ total }) => total))
  // A long period has no room for every date.
  const every = days.length > 14 ? 5 : 1
  return (
    <div className={styles.plot}>
      <span className={styles.scale} aria-hidden>
        <small>{most.toLocaleString('vi-VN')}</small>
        <small>{Math.round(most / 2).toLocaleString('vi-VN')}</small>
        <small>0</small>
      </span>
      <ol
        className={styles.columns}
        data-every={every}
        data-chosen={days.some(({ day }) => day === chosen)}
      >
        {days.map(({ day, total, failed }, index) => {
          const date = dayjs(day).format('DD/MM')
          const words = t('admin.audit.activity.day', { day: date, total, failed })
          return (
            <li key={day}>
              <Tooltip title={words}>
                <button
                  type="button"
                  aria-label={words}
                  aria-pressed={day === chosen}
                  onClick={() => onChoose(day === chosen ? '' : day)}
                >
                  <span
                    data-motion="grow"
                    style={{ height: `${(total / most) * 100}%`, '--order': index + 4 }}
                  >
                    <i data-failed style={{ flexGrow: failed }} />
                    <i style={{ flexGrow: total - failed }} />
                  </span>
                </button>
              </Tooltip>
              <small aria-hidden>{(days.length - 1 - index) % every === 0 ? date : '\u00A0'}</small>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const everything = ({ countsByAction }: AuditSummary) =>
  Object.values(countsByAction).reduce((sum, count) => sum + count, 0)

/** What each number counts, and the filters that list the same events below. */
const figures = [
  { key: 'all', read: everything, filter: {} },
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

function Figures({ day, onChoose }: ActivityProps) {
  const { t } = useTranslation()
  const { data } = useQuery(summaryQuery(day))
  const { data: before } = useQuery(
    summaryQuery(dayjs(day).subtract(1, 'day').format('YYYY-MM-DD')),
  )
  const compare = (now: number, then: number) => {
    if (now === then) return t('admin.audit.summary.same')
    return t(now > then ? 'admin.audit.summary.more' : 'admin.audit.summary.fewer', {
      count: Math.abs(now - then),
    })
  }

  return (
    <section className={styles.figures} aria-label={t('admin.audit.summary.label')}>
      <CardTitle>
        {day === warehouseDay()
          ? t('admin.audit.summary.today')
          : t('admin.audit.summary.day', { day: dayjs(day).format('DD/MM/YYYY') })}
      </CardTitle>
      <div>
        {figures.map(({ key, read, filter }) => {
          const value = data && read(data)
          const content = (
            <>
              <span>{t(`admin.audit.summary.${key}`)}</span>
              <b data-alert={key === 'failures' && Boolean(value)}>
                <Rolling text={value?.toLocaleString('vi-VN') ?? '\u00A0'} />
              </b>
              <small>
                {value !== undefined && before ? compare(value, read(before)) : '\u00A0'}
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
