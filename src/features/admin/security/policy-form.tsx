import { Button, InputNumber } from 'antd'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { SaveBar } from '@/features/admin/forms/save-bar'
import { useChange } from '@/features/admin/forms/use-change'
import cardStyles from '@/features/admin/list/record-list.module.css'
import { policyChanges } from './policy-changes'
import styles from './policy-form.module.css'
import { policyFields, savePolicy, type Policy, type Revision } from './security-api'

const GROUPS = ['password', 'lockout', 'session'] as const
type Typed = Record<keyof Policy, number | null>

/** Typed values stay as they are, right or wrong, until they are saved or dropped. */
export function PolicyForm({ current }: { current: Revision }) {
  const { t } = useTranslation()
  const [typed, setTyped] = useState<Typed>(current.value)
  const [asking, setAsking] = useState(false)

  const isWrong = ({ name, min, max }: (typeof policyFields)[number]) => {
    const value = typed[name]
    return value === null || !Number.isInteger(value) || value < min || value > max
  }
  const wrong = policyFields.some(isWrong)
  const touched = policyFields.filter(({ name }) => typed[name] !== current.value[name]).length
  // An empty box counts as untouched here. It cannot be saved anyway.
  const next = Object.fromEntries(
    policyFields.map(({ name }) => [name, typed[name] ?? current.value[name]]),
  ) as Policy

  const save = useChange({
    task: t('admin.security.saveTask'),
    run: (reason: string) => savePolicy(current.version, next, reason),
    onDone: () => setAsking(false),
  })

  return (
    <>
      <section className={cardStyles.card}>
        {GROUPS.map((group) => (
          <fieldset key={group} className={styles.group} aria-labelledby={`policy-${group}`}>
            <div className={styles.about}>
              <h2 id={`policy-${group}`}>{t(`admin.security.groups.${group}.title`)}</h2>
              <p>{t(`admin.security.groups.${group}.description`)}</p>
            </div>
            <div>
              {policyFields
                .filter((field) => field.group === group)
                .map((field) => (
                  <PolicyRow
                    key={field.name}
                    field={field}
                    value={typed[field.name]}
                    wrong={isWrong(field)}
                    changed={typed[field.name] !== current.value[field.name]}
                    onChange={(value) => setTyped({ ...typed, [field.name]: value })}
                  />
                ))}
            </div>
          </fieldset>
        ))}
      </section>
      <SaveBar
        changes={touched}
        note={t(wrong ? 'admin.security.fixFirst' : 'admin.security.unsaved', { count: touched })}
      >
        <Button onClick={() => setTyped(current.value)}>{t('admin.discard')}</Button>
        <Button type="primary" disabled={wrong} onClick={() => setAsking(true)}>
          {t('admin.save')}
        </Button>
      </SaveBar>
      <ReasonDialog
        open={asking}
        title={t('admin.security.saveTitle')}
        confirm={t('admin.save')}
        reasons="admin.security.reasons"
        pending={save.isPending}
        onSubmit={(reason) => save.mutate(reason)}
        onClose={() => setAsking(false)}
      >
        <ChangeList changes={policyChanges(current.value, next, t)} />
      </ReasonDialog>
    </>
  )
}

type PolicyRowProps = {
  field: (typeof policyFields)[number]
  value: number | null
  wrong: boolean
  changed: boolean
  onChange: (value: number | null) => void
}

function PolicyRow({ field, value, wrong, changed, onChange }: PolicyRowProps) {
  const { t } = useTranslation()
  const id = useId()
  const { name, min, max } = field
  return (
    <div className={styles.row} data-changed={changed}>
      <div>
        <label htmlFor={id}>{t(`admin.security.fields.${name}.label`)}</label>
        <small id={`${id}-note`} data-error={wrong} role={wrong ? 'alert' : undefined}>
          {t(wrong ? 'admin.security.outOfRange' : `admin.security.fields.${name}.hint`, {
            min,
            max,
          })}
        </small>
      </div>
      <InputNumber<number>
        id={id}
        className={styles.input}
        value={value}
        precision={0}
        status={wrong ? 'error' : ''}
        suffix={t(`admin.security.fields.${name}.unit`)}
        aria-invalid={wrong}
        aria-describedby={`${id}-note`}
        onChange={onChange}
      />
    </div>
  )
}
