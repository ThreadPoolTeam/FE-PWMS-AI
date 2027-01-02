import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LandingFooter } from '@/features/landing/frame/landing-footer'
import { LandingHeader } from '@/features/landing/frame/landing-header'
import landing from '@/features/landing/landing-page.module.css'
import { ContactText } from '@/shared/contact-text'
import { formatDate } from '@/shared/date'
import { EFFECTIVE_FROM, type Policy, type PolicySection } from './policies'
import styles from './policy-pages.module.css'

const TURNSTILE_POLICY = 'https://www.cloudflare.com/turnstile-privacy-policy/'

const TurnstileLink = ({ children }: { children?: ReactNode }) => (
  <a href={TURNSTILE_POLICY} target="_blank" rel="noreferrer">
    {children}
  </a>
)

function PolicyPage({ policy }: { policy: Policy }) {
  const { t } = useTranslation()
  const title = t(`policy.${policy}.title`)
  const key = `policy.${policy}.sections`
  const sections = t(key, { returnObjects: true }) as unknown as PolicySection[]

  useEffect(() => {
    const previous = document.title
    document.title = t('policy.pageTitle', { title })
    const target = document.getElementById(window.location.hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    return () => {
      document.title = previous
    }
  }, [t, title])

  return (
    <div id="top" className={landing.page}>
      <LandingHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <h1>{title}</h1>
          <p>{t('policy.effective', { date: formatDate(EFFECTIVE_FROM) })}</p>
          <p className={styles.draft}>{t('policy.draft')}</p>
        </header>
        <nav className={styles.contents} aria-labelledby="policy-contents">
          <h2 id="policy-contents">{t('policy.contents')}</h2>
          <ol>
            {sections.map(({ id, title: name }) => (
              <li key={id}>
                <a href={`#${id}`}>{name}</a>
              </li>
            ))}
          </ol>
        </nav>
        <article className={styles.article}>
          {sections.map((section, index) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              <Texts of={section.text} from={`${key}.${index}.text`} />
              {section.list && (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.table && <Table {...section.table} />}
              <Texts of={section.after} from={`${key}.${index}.after`} />
            </section>
          ))}
          <p className={styles.contact}>
            <ContactText i18nKey="policy.contact" />
          </p>
        </article>
      </main>
      <LandingFooter />
    </div>
  )
}

/** Each text is looked up by its own key, because it may hold links. */
const Texts = ({ of: texts = [], from }: { of?: string[]; from: string }) =>
  texts.map((text, index) => (
    <p key={text}>
      <ContactText i18nKey={`${from}.${index}`} components={{ turnstile: <TurnstileLink /> }} />
    </p>
  ))

const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <table>
    <thead>
      <tr>
        {head.map((name) => (
          <th key={name} scope="col">
            {name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(([name, ...cells]) => (
        <tr key={name}>
          <th scope="row">{name}</th>
          {cells.map((cell) => (
            <td key={cell}>{cell}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
)

export const PrivacyPage = () => <PolicyPage key="privacy" policy="privacy" />
export const SecurityPage = () => <PolicyPage key="security" policy="security" />
export const TermsPage = () => <PolicyPage key="terms" policy="terms" />
