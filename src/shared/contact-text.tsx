import type { ReactElement, ReactNode } from 'react'
import { Trans } from 'react-i18next'
import { CONTACT_EMAIL } from './contact'
import styles from './contact-text.module.css'

const MailLink = ({ children }: { children?: ReactNode }) => (
  <a className={styles.mail} href={`mailto:${CONTACT_EMAIL}`}>
    {children}
  </a>
)

type ContactTextProps = {
  /** A text that holds `<mail>{{email}}</mail>`. */
  i18nKey: string
  count?: number
  /** Other links in the same text. */
  components?: Record<string, ReactElement>
}

/** A sentence with the support address in it as a mail link. */
export const ContactText = ({ i18nKey, count, components }: ContactTextProps) => (
  <Trans
    i18nKey={i18nKey}
    count={count}
    values={{ email: CONTACT_EMAIL }}
    components={{ mail: <MailLink />, ...components }}
  />
)
