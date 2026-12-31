import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { POLICIES } from '@/features/landing/policy/policies'
import { SECTION_IDS, type JumpTo } from '@/features/landing/section-ids'
import { CONTACT_EMAIL } from '@/shared/contact'
import { SectionLink } from './section-link'
import styles from './landing-footer.module.css'

const YEAR = new Date().getFullYear()

export function LandingFooter({ onJump }: { onJump?: JumpTo }) {
  const { t } = useTranslation()

  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <div className={styles.about}>
          <strong>{t('landing.brand')}</strong>
          <p>{t('landing.footer.description')}</p>
          <address>
            {/* The phone number is still a placeholder, so it is not a link. */}
            <span>{t('landing.footer.contact.phone')}</span>
            <span>
              {t('landing.footer.contact.email')}{' '}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </span>
            <span>{t('landing.footer.contact.address')}</span>
          </address>
        </div>
        <nav aria-labelledby="footer-page">
          <h2 id="footer-page">{t('landing.footer.page')}</h2>
          <ul>
            {SECTION_IDS.map((id) => (
              <li key={id}>
                <SectionLink to={id} onJump={onJump}>
                  {t(`landing.nav.${id}`)}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-account">
          <h2 id="footer-account">{t('landing.footer.account')}</h2>
          <ul>
            <li>
              <Link to="/login">{t('landing.login')}</Link>
            </li>
            <li>
              <SectionLink to="faq-account" onJump={onJump}>
                {t('landing.footer.getAccount')}
              </SectionLink>
            </li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-policy">
          <h2 id="footer-policy">{t('landing.footer.policy')}</h2>
          <ul>
            {POLICIES.map((policy) => (
              <li key={policy}>
                <Link to={`/${policy}`}>{t(`policy.${policy}.title`)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{t('landing.footer.devices')}</h2>
          <p>{t('landing.footer.devicesDescription')}</p>
        </div>
      </div>
      <div className={styles.bottom}>
        <span>{t('landing.footer.copyright', { year: YEAR })}</span>
        <a href="#top" onClick={onJump}>
          {t('landing.footer.backToTop')}
        </a>
      </div>
    </footer>
  )
}
