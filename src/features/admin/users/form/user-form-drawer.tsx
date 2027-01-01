import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Button, Checkbox } from 'antd'
import { useEffect, useId } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SideDrawer } from '@/features/admin/details/side-drawer'
import { Choices } from '@/features/admin/forms/choices'
import { SaveButton } from '@/features/admin/forms/fit-dialog'
import { FieldGroup, FieldPair, FormField, Note } from '@/features/admin/forms/form-field'
import { PhoneField } from '@/features/admin/forms/phone-field'
import { cleanReason, ReasonText } from '@/features/admin/forms/reason-text'
import { useChange } from '@/features/admin/forms/use-change'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import styles from './user-form-drawer.module.css'
import { NOT_CODE, emailChanged, LIMITS, userSchema, type UserFormValues } from './user-schema'
import { createUser, updateUser, type User } from '@/features/admin/users/users-api'

type UserFormDrawerProps = {
  /** Left out to create a new account. */
  user?: User
  open: boolean
  onClose: () => void
}

const FIELDS = ['fullName', 'employeeCode', 'department', 'email', 'phoneNumber'] as const

const valuesOf = (user?: User): UserFormValues => ({
  fullName: user?.fullName ?? '',
  employeeCode: user?.employeeCode ?? '',
  department: user?.department ?? '',
  email: user?.email ?? '',
  phoneNumber: user?.phoneNumber ?? '',
  roleIds: [],
  isActive: true,
  reason: '',
})

export function UserFormDrawer({ user, open, onClose }: UserFormDrawerProps) {
  const { t } = useTranslation()
  const formId = useId()
  const form = useForm({
    resolver: zodResolver(userSchema(user?.email)),
    defaultValues: valuesOf(user),
    mode: 'onTouched',
  })
  const { control, reset } = form
  // Reading `dirtyFields` also makes the form keep track of them for `keepDirtyValues`.
  const edited = Object.keys(form.formState.dirtyFields).length > 0
  // Starts from the latest saved values each time it opens. When somebody else saves meanwhile, what
  // was typed here stays and only the other fields follow.
  useEffect(() => {
    reset(valuesOf(user), { keepDirtyValues: open })
  }, [open, user, reset])

  const save = useChange({
    task: ({ fullName }: UserFormValues) =>
      t(user ? 'admin.users.updateTask' : 'admin.users.createTask', { name: fullName }),
    run: ({ roleIds, isActive, reason, ...fields }: UserFormValues) =>
      user
        ? updateUser(user, { ...fields, reason: cleanReason(reason) || undefined })
        : createUser({ ...fields, roleIds, isActive }),
    onDone: onClose,
    onFieldErrors: (errors) => {
      const wrong = [...FIELDS, 'roleIds' as const, 'reason' as const].filter(
        (name) => errors[name],
      )
      wrong.forEach((name, index) =>
        form.setError(name, { message: errors[name]?.[0] }, { shouldFocus: index === 0 }),
      )
      return wrong.length > 0
    },
  })

  return (
    <SideDrawer
      open={open}
      title={user ? t('admin.users.editTitle') : t('admin.users.createTitle')}
      onClose={onClose}
      closeOnOutside={!edited}
      footer={
        <>
          <FilledCount form={form} />
          <Button disabled={save.isPending} onClick={onClose}>
            {t('admin.cancel')}
          </Button>
          <SaveButton
            form={formId}
            label={t(user ? 'admin.save' : 'admin.users.create')}
            pending={save.isPending}
          />
        </>
      }
    >
      <form
        id={formId}
        className={styles.form}
        noValidate
        onSubmit={(event) =>
          void form.handleSubmit((values) => {
            if (!save.isPending) save.mutate(values)
          })(event)
        }
      >
        <FieldGroup title={t('admin.users.about')}>
          <FormField
            control={control}
            name="fullName"
            label={t('admin.users.fullName')}
            maxLength={LIMITS.fullName}
            autoComplete="off"
          />
          <FieldPair>
            <FormField
              control={control}
              name="employeeCode"
              label={t('admin.users.employeeCode')}
              maxLength={LIMITS.employeeCode}
              drop={NOT_CODE}
              autoComplete="off"
            />
            <FormField
              control={control}
              name="department"
              label={t('admin.users.department')}
              maxLength={LIMITS.department}
              autoComplete="off"
            />
          </FieldPair>
        </FieldGroup>
        <FieldGroup title={t('admin.users.contact')}>
          <FormField
            control={control}
            name="email"
            label={t('admin.users.email')}
            maxLength={LIMITS.email}
            inputMode="email"
            autoComplete="off"
          />
          {user && <EmailReason form={form} email={user.email} />}
          <PhoneField control={control} name="phoneNumber" label={t('admin.users.phoneOptional')} />
        </FieldGroup>
        {!user && <NewAccountFields form={form} />}
      </form>
    </SideDrawer>
  )
}

type UserForm = ReturnType<typeof useForm<UserFormValues>>

/** One square per field, lit once it is filled. */
function FilledCount({ form }: { form: UserForm }) {
  const { t } = useTranslation()
  const values = useWatch({ control: form.control, name: FIELDS })
  const filled = values.filter((value) => value.trim() !== '').length
  return (
    <span className={styles.count}>
      <span aria-hidden>
        {FIELDS.map((name, index) => (
          <i key={name} data-on={index < filled} />
        ))}
      </span>
      <small>{t('admin.filled', { filled, total: FIELDS.length })}</small>
    </span>
  )
}

/** Changing the address signs the person out, so it has to be explained. */
function EmailReason({ form, email }: { form: UserForm; email: string }) {
  const { t } = useTranslation()
  const typed = useWatch({ control: form.control, name: 'email' })
  if (!emailChanged(email, typed)) return null

  return (
    <div className={styles.reason}>
      <p>{t('admin.users.emailEffect')}</p>
      <Controller
        control={form.control}
        name="reason"
        render={({ field, fieldState }) => (
          <ReasonText
            ref={field.ref}
            label={t('admin.users.emailReason')}
            value={field.value}
            onChange={field.onChange}
            suggestion={t('admin.users.emailSuggestion')}
            error={fieldState.error?.message && t(fieldState.error.message)}
          />
        )}
      />
    </div>
  )
}

function NewAccountFields({ form }: { form: UserForm }) {
  const { t } = useTranslation()
  const { data: roles } = useQuery(allRolesQuery)

  return (
    <>
      <FieldGroup title={t('admin.users.roles')}>
        <Controller
          control={form.control}
          name="roleIds"
          render={({ field, fieldState }) => (
            <div>
              <Choices
                label={t('admin.users.roles')}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value)
                  if (value.length > 0) form.clearErrors('roleIds')
                }}
                options={(roles?.items ?? [])
                  .filter(({ isActive }) => isActive)
                  .map(({ id, name }) => ({ value: id, label: name }))}
              />
              <Note
                id="new-roles-note"
                error={fieldState.error?.message && t(fieldState.error.message)}
              />
            </div>
          )}
        />
      </FieldGroup>
      <Controller
        control={form.control}
        name="isActive"
        render={({ field }) => (
          <div className={styles.invite}>
            <Checkbox
              checked={field.value}
              onChange={(event) => field.onChange(event.target.checked)}
            >
              {t('admin.users.inviteNow')}
            </Checkbox>
            <small>{t(field.value ? 'admin.users.inviteHint' : 'admin.users.noInviteHint')}</small>
          </div>
        )}
      />
    </>
  )
}
