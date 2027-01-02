import {
  ClockCircleOutlined,
  FieldTimeOutlined,
  GlobalOutlined,
  KeyOutlined,
  LockOutlined,
  MailOutlined,
} from '@ant-design/icons'
import { Checkbox, InputNumber, Slider } from 'antd'
import { useQueryClient } from '@tanstack/react-query'
import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { SaveBar } from '@/features/admin/forms/save-bar'
import { useChange } from '@/features/admin/forms/use-change'
import { CardTitle } from '@/features/admin/list/card'
import { policyChanges } from './policy-changes'
import styles from './policy-form.module.css'
import { PolicyPreview } from './policy-preview'
import {
  policyFields,
  savePolicy,
  securityQuery,
  type Policy,
  type PolicyName,
  type Revision,
} from './security-api'

const GROUPS: { name: (typeof policyFields)[number]['group']; icon: ReactNode }[] = [
  { name: 'password', icon: <KeyOutlined /> },
  { name: 'lockout', icon: <LockOutlined /> },
  { name: 'network', icon: <GlobalOutlined /> },
  { name: 'session', icon: <FieldTimeOutlined /> },
  { name: 'alerts', icon: <MailOutlined /> },
]
type Typed = Record<PolicyName, number | null> & Pick<Policy, 'skipTurnstile'>

/**
 * Typed values stay as they are, right or wrong, until they are saved or dropped. Fields nobody typed
 * in follow the saved values, so saving never undoes what somebody else changed meanwhile.
 */
export function PolicyForm({ current }: { current: Revision }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [edits, setEdits] = useState<Partial<Typed>>({})
  const typed: Typed = { ...current.value, ...edits }
  const [asking, setAsking] = useState(false)

  /** What to say under the field, or nothing when it can be saved. */
  const problemOf = ({ name, min, max }: (typeof policyFields)[number]) => {
    const value = typed[name]
    if (value === null || !Number.isInteger(value) || value < min || value > max) {
      return t('admin.security.outOfRange', { min, max })
    }
    const { ipFailedLoginLimit: limit } = typed
    return name === 'ipFailedLoginLimitWithoutTurnstile' && limit !== null && value > limit
      ? t('admin.security.aboveLimit', { max: limit })
      : undefined
  }
  const wrong = policyFields.some((field) => problemOf(field) !== undefined)
  const skipTouched = typed.skipTurnstile !== current.value.skipTurnstile
  const touched =
    policyFields.filter(({ name }) => typed[name] !== current.value[name]).length +
    Number(skipTouched)
  // An empty box counts as untouched here. It cannot be saved anyway.
  const next = {
    ...Object.fromEntries(
      policyFields.map(({ name }) => [name, typed[name] ?? current.value[name]]),
    ),
    skipTurnstile: typed.skipTurnstile,
  } as Policy

  const save = useChange({
    task: t('admin.security.saveTask'),
    run: (reason: string) => savePolicy(current.version, next, reason),
    onDone: (saved) => {
      client.setQueryData(securityQuery.queryKey, saved)
      setEdits({})
      setAsking(false)
    },
  })

  return (
    <div className={styles.page}>
      <div className={styles.groups}>
        {GROUPS.map(({ name: group, icon }, index) => (
          <fieldset
            key={group}
            className={styles.group}
            data-motion="rise"
            style={{ '--order': index * 2 + 2 }}
            aria-labelledby={`policy-${group}`}
          >
            <div className={styles.about}>
              <span aria-hidden>{icon}</span>
              <div>
                <CardTitle id={`policy-${group}`}>
                  {t(`admin.security.groups.${group}.title`)}
                </CardTitle>
                <p>{t(`admin.security.groups.${group}.description`)}</p>
              </div>
            </div>
            <div className={styles.rows}>
              {policyFields
                .filter((field) => field.group === group)
                .map((field) => (
                  <PolicyRow
                    key={field.name}
                    field={field}
                    value={typed[field.name]}
                    problem={problemOf(field)}
                    changed={typed[field.name] !== current.value[field.name]}
                    onChange={(value) => setEdits({ ...edits, [field.name]: value })}
                  />
                ))}
              {group === 'network' && (
                <div className={styles.skip}>
                  <Checkbox
                    checked={typed.skipTurnstile}
                    aria-describedby="policy-skip-note"
                    onChange={(event) =>
                      setEdits({ ...edits, skipTurnstile: event.target.checked })
                    }
                  >
                    <b data-changed={skipTouched}>{t('admin.security.skipTurnstile.label')}</b>
                  </Checkbox>
                  <small id="policy-skip-note" data-error={typed.skipTurnstile}>
                    {t(
                      typed.skipTurnstile
                        ? 'admin.security.skipTurnstile.warning'
                        : 'admin.security.skipTurnstile.hint',
                    )}
                  </small>
                </div>
              )}
            </div>
            <p className={styles.since}>
              <ClockCircleOutlined aria-hidden />
              {t(`admin.security.groups.${group}.since`)}
            </p>
          </fieldset>
        ))}
      </div>
      <PolicyPreview policy={next} current={current.value} />
      <SaveBar
        changes={touched}
        note={t(wrong ? 'admin.security.fixFirst' : 'admin.security.unsaved', { count: touched })}
        blocked={wrong}
        onDiscard={() => setEdits({})}
        onSave={() => setAsking(true)}
      />
      <ReasonDialog
        open={asking}
        title={t('admin.security.saveTitle')}
        confirm={t('admin.security.saveNow')}
        reasons="admin.security.reasons"
        pending={save.isPending}
        onSubmit={(reason) => save.mutate(reason)}
        onClose={() => setAsking(false)}
      >
        <ChangeList changes={policyChanges(current.value, next, t)} />
      </ReasonDialog>
    </div>
  )
}

type PolicyRowProps = {
  field: (typeof policyFields)[number]
  value: number | null
  problem?: string
  changed: boolean
  onChange: (value: number | null) => void
}

function PolicyRow({ field, value, problem, changed, onChange }: PolicyRowProps) {
  const { t } = useTranslation()
  const id = useId()
  const { name, min, max } = field
  const wrong = problem !== undefined
  const label = t(`admin.security.fields.${name}.label`)
  return (
    <div className={styles.row} data-changed={changed}>
      <div>
        <label htmlFor={id}>{label}</label>
        <small id={`${id}-note`} data-error={wrong} role={wrong ? 'alert' : undefined}>
          {problem ?? t(`admin.security.fields.${name}.hint`, { min, max })}
        </small>
      </div>
      <Slider
        className={styles.slider}
        min={min}
        max={max}
        value={value ?? min}
        tooltip={{ open: false }}
        ariaLabelForHandle={t('admin.security.drag', { name: label })}
        onChange={onChange}
      />
      <InputNumber<number>
        id={id}
        className={styles.input}
        value={value}
        precision={0}
        controls={false}
        status={wrong ? 'error' : ''}
        suffix={t(`admin.security.fields.${name}.unit`)}
        aria-invalid={wrong}
        aria-describedby={`${id}-note`}
        onChange={onChange}
      />
    </div>
  )
}
