import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './brand.module.css'

/** The red container of the landing page, small enough to stay when the sidebar is collapsed. */
export function Brand() {
  const { t } = useTranslation()
  return (
    <Link to="/" className={styles.brand} aria-label={t('menu.home')}>
      <span className={styles.mark} aria-hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M3.5 7.5h17v9.5h-17z" strokeLinejoin="round" />
          <path d="M7.8 10.2v4.1M12 10.2v4.1M16.2 10.2v4.1" strokeLinecap="round" />
        </svg>
      </span>
      <span className={styles.words}>
        <b>{t('landing.brand')}</b>
        <small>{t('menu.product')}</small>
      </span>
    </Link>
  )
}
