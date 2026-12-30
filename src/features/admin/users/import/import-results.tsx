import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Person } from '@/features/admin/details/people/person'
import { DrawerSection } from '@/features/admin/details/side-drawer'
import { importStatusQuery, type ImportResult } from '@/features/admin/users/users-api'
import { Loader } from '@/shared/loader/loader'
import styles from './import-results.module.css'

const SHOWN_PEOPLE = 50

export type RowError = { row: number; column: string; message: string }

export function WrongCells({ errors }: { errors: RowError[] }) {
  const { t } = useTranslation()
  return (
    <DrawerSection title={t('admin.users.import.toFix')}>
      <ul className={styles.rows}>
        {errors.map(({ row, column, message }) => (
          <li key={`${row}${column}${message}`}>
            <b>
              {t('admin.users.import.cell', {
                row,
                column: t(`admin.users.import.columns.${column}`, { defaultValue: '' }),
              })}
            </b>
            <span>{message}</span>
          </li>
        ))}
      </ul>
    </DrawerSection>
  )
}

export function People({ result }: { result: ImportResult }) {
  const { t } = useTranslation()
  const rest = result.total - SHOWN_PEOPLE
  return (
    <DrawerSection title={t('admin.users.import.willAdd', { count: result.total })}>
      <ul className={styles.rows}>
        {result.users.slice(0, SHOWN_PEOPLE).map(({ employeeCode, fullName, email }) => (
          <li key={employeeCode} className={styles.personRow}>
            <Person name={fullName} note={email} />
            <span>{employeeCode}</span>
          </li>
        ))}
        {rest > 0 && <li>{t('admin.users.import.andMore', { count: rest })}</li>}
      </ul>
    </DrawerSection>
  )
}

/** The accounts exist by now. This follows the invitations, which go out in the background. */
export function ImportProgress({ id }: { id: string }) {
  const { t } = useTranslation()
  const { data: status } = useQuery(importStatusQuery(id))
  if (!status) return <Loader />

  const handled = status.sent + status.failed
  return (
    <>
      <output className={styles.progress}>
        <b>{t('admin.users.import.created', { count: status.total })}</b>
        <span>{t('admin.users.import.sent', { sent: status.sent, total: status.total })}</span>
        <i aria-hidden>
          <u style={{ width: `${(handled / Math.max(1, status.total)) * 100}%` }} />
        </i>
        <small>
          {t(status.pending > 0 ? 'admin.users.import.sending' : 'admin.users.import.finished')}
        </small>
      </output>
      {status.failedUsers.length > 0 && (
        <DrawerSection title={t('admin.users.import.notSent')}>
          <ul className={styles.rows}>
            {status.failedUsers.map(({ employeeCode, fullName }) => (
              <li key={employeeCode} className={styles.personRow}>
                <Person name={fullName} note={employeeCode} />
              </li>
            ))}
          </ul>
        </DrawerSection>
      )}
    </>
  )
}
