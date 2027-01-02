import { useTranslation } from 'react-i18next'
import { RevealHeading } from '@/features/landing/motion/reveal-heading'
import type { Stage } from '@/features/landing/motion/stage'
import { ContactText } from '@/shared/contact-text'
import styles from './faq.module.css'

const QUESTIONS = ['audience', 'ai', 'install', 'account', 'privacy', 'dangerous'] as const

export function Faq({ stage }: { stage: Stage }) {
  const { t } = useTranslation()

  return (
    <section id="faq" className={styles.faq}>
      <RevealHeading stage={stage} text={t('landing.faq.title')} />
      <div className={styles.list}>
        {QUESTIONS.map((key, index) => (
          <details key={key} id={`faq-${key}`} name="faq" open={index === 0}>
            <summary>{t(`landing.faq.${key}.question`)}</summary>
            <p>
              <ContactText i18nKey={`landing.faq.${key}.answer`} />
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
