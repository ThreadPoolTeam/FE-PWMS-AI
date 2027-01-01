import { GlobalOutlined, LockOutlined, LogoutOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CardTitle } from '@/features/admin/list/card'
import styles from './policy-preview.module.css'
import type { Policy } from './security-api'

/** More squares than this turn into a grey bar nobody can count. */
const MOST_SQUARES = 24

/** What the numbers mean for the people who log in. Follows every keystroke. */
export function PolicyPreview({ policy, current }: { policy: Policy; current: Policy }) {
  const { t } = useTranslation()
  const isNew = (...names: (keyof Policy)[]) => names.some((name) => policy[name] !== current[name])
  const clamp = (value: number, max: number) => Math.min(Math.max(Math.trunc(value) || 0, 0), max)
  const letters = clamp(policy.passwordMinLength, MOST_SQUARES)
  const tries = clamp(policy.failedLoginLimit, 5)
  const hours = clamp(policy.sessionMaxHours, 12)

  return (
    <aside
      className={styles.preview}
      data-motion="rise"
      style={{ '--order': 6 }}
      aria-label={t('admin.security.preview.title')}
    >
      <header>
        <CardTitle>{t('admin.security.preview.title')}</CardTitle>
      </header>
      <Rule
        changed={isNew('passwordMinLength', 'passwordHistoryCount')}
        words={t('admin.security.preview.password', policy)}
      >
        <span className={styles.letters}>
          {Array.from({ length: letters }, (_, index) => (
            <i key={index} data-motion="pop" />
          ))}
          {policy.passwordMinLength > MOST_SQUARES && (
            <b>+{policy.passwordMinLength - MOST_SQUARES}</b>
          )}
        </span>
      </Rule>
      <Rule
        changed={isNew('failedLoginLimit', 'failedLoginWindowMinutes', 'lockoutMinutes')}
        words={t('admin.security.preview.lockout', policy)}
      >
        <span className={styles.tries}>
          {Array.from({ length: tries }, (_, index) => (
            <i key={index} data-motion="pop">
              {index + 1}
            </i>
          ))}
          <b>
            <LockOutlined />{' '}
            {t('admin.security.values.lockoutMinutes', { count: policy.lockoutMinutes })}
          </b>
        </span>
      </Rule>
      <Rule
        changed={isNew(
          'ipFailedLoginLimit',
          'ipFailedLoginLimitWithoutTurnstile',
          'ipBlockMinutes',
          'skipTurnstile',
        )}
        words={t('admin.security.preview.network', {
          limit: policy.skipTurnstile
            ? policy.ipFailedLoginLimitWithoutTurnstile
            : policy.ipFailedLoginLimit,
          minutes: policy.ipBlockMinutes,
        })}
      >
        <span className={styles.tries}>
          <b>
            <GlobalOutlined />{' '}
            {t('admin.security.values.ipBlockMinutes', { count: policy.ipBlockMinutes })}
          </b>
        </span>
      </Rule>
      <Rule
        changed={isNew('sessionIdleMinutes', 'sessionMaxHours')}
        words={t('admin.security.preview.session', policy)}
      >
        <span className={styles.hours}>
          {Array.from({ length: 12 }, (_, index) => (
            <i key={index} data-on={index < hours} />
          ))}
          <LogoutOutlined />
        </span>
      </Rule>
    </aside>
  )
}

function Rule(props: { changed: boolean; words: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className={styles.rule}>
      <div aria-hidden>{props.children}</div>
      <p>
        {props.words}
        {props.changed && <small>{t('admin.security.preview.changed')}</small>}
      </p>
    </div>
  )
}
