import { useTranslation } from 'react-i18next'
import { MIN_LENGTH, type PasswordRule } from './password-rules'
import styles from './rule-list.module.css'

type RuleListProps = { rules: PasswordRule[]; typed: string; minLength?: number }

/** What a new password needs, each square lit as soon as it is met. */
export function RuleList({ rules, typed, minLength = MIN_LENGTH }: RuleListProps) {
  const { t } = useTranslation()
  return (
    <ul className={styles.rules}>
      {rules.map(({ key, met }) => (
        <li key={key} data-met={met(typed)}>
          <i aria-hidden />
          {t(`newPassword.rules.${key}`, { min: minLength })}
        </li>
      ))}
    </ul>
  )
}
