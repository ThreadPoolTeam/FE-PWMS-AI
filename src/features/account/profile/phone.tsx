import { CheckOutlined, CloseOutlined, EditOutlined } from '@ant-design/icons'
import { useQueryClient } from '@tanstack/react-query'
import { Button, type InputRef } from 'antd'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Note } from '@/features/admin/forms/form-field'
import { useLeaveGuard } from '@/features/admin/forms/leave-guard'
import { useChange } from '@/features/admin/forms/use-change'
import { phoneError } from '@/features/admin/forms/phone-field'
import { isPhone, samePhone } from '@/shared/phone/phone'
import { PhoneInput, PhoneText } from '@/shared/phone/phone-input'
import { Loader } from '@/shared/loader/loader'
import { profileQuery, type Profile } from '@/shared/profile'
import styles from './phone.module.css'
import { updatePhone } from './profile-api'

/** Edited in place, because it is the only detail people may change themselves. */
export function Phone({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const saved = samePhone(profile.phoneNumber)
  const [typed, setTyped] = useState<string>()
  const [error, setError] = useState<string>()
  const changed = typed !== undefined && typed !== saved
  useLeaveGuard(changed, 'page')

  // Not a ref callback: Ant Design calls those again on every blur, which would pull the focus back.
  const input = useRef<InputRef>(null)
  const editing = typed !== undefined
  useEffect(() => {
    if (editing) input.current?.focus()
  }, [editing])

  // Closing the field takes the focus back to the button that opened it.
  const closing = useRef(false)
  const focusButton = useCallback((button: HTMLButtonElement | null) => {
    if (closing.current) button?.focus()
    closing.current = false
  }, [])
  const stop = () => {
    closing.current = true
    setTyped(undefined)
    setError(undefined)
  }
  const save = useChange({
    task: t('me.phone.task'),
    run: (phoneNumber: string) => updatePhone(profile, phoneNumber),
    onDone: (updated) => {
      client.setQueryData(profileQuery.queryKey, (old) => old && { ...old, ...updated })
      stop()
    },
    onFieldErrors: ({ phoneNumber }) => {
      setError(phoneNumber?.[0])
      return phoneNumber !== undefined
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!changed) return stop()
    if (!isPhone(typed)) return setError(phoneError(t, 'admin.users.errors.phoneNumber', typed))
    save.mutate(typed)
  }

  if (typed === undefined) {
    return (
      <button
        ref={focusButton}
        type="button"
        className={styles.value}
        aria-label={t('me.phone.edit')}
        onClick={() => setTyped(saved)}
      >
        <span data-missing={saved === ''}>
          {saved ? <PhoneText value={saved} /> : t('admin.missing')}
        </span>
        <EditOutlined aria-hidden />
      </button>
    )
  }
  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <div>
        <PhoneInput
          ref={input}
          className={styles.input}
          label={t('admin.users.phoneNumber')}
          invalid={error !== undefined}
          describedBy={error && 'phone-note'}
          value={typed}
          onChange={(value) => {
            setTyped(value)
            setError(undefined)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !save.isPending) stop()
          }}
        />
        <Button
          type="primary"
          htmlType="submit"
          icon={<CheckOutlined aria-hidden />}
          aria-label={t('admin.save')}
          loading={save.isPending && { icon: <Loader /> }}
        />
        <Button
          icon={<CloseOutlined aria-hidden />}
          aria-label={t('admin.cancel')}
          disabled={save.isPending}
          onClick={stop}
        />
      </div>
      <Note id="phone-note" error={error} />
    </form>
  )
}
