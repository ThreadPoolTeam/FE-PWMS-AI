import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Select } from 'antd'
import { useEffect, useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { FitDialog } from '@/features/admin/forms/fit-dialog'
import { FormField, Note } from '@/features/admin/forms/form-field'
import { useChange } from '@/features/admin/forms/use-change'
import { isCode, NOT_CODE } from '@/features/admin/users/form/user-schema'
import styles from './role-dialog.module.css'
import { allRolesQuery, cloneRole, updateRole, type Role } from './roles-api'

type RoleDialogProps = {
  /** The role to rename. Left out to create one. */
  role?: Role
  /** The role to copy, when that is already known. */
  source?: Role
  open: boolean
  onClose: () => void
}

const CODE_MAX = 64

const schema = (creating: boolean) =>
  z.object({
    sourceRoleId: z.string().refine((id) => !creating || id !== '', 'admin.roles.errors.source'),
    name: z.string().trim().min(1, 'admin.roles.errors.name').max(100, 'admin.roles.errors.name'),
    code: z
      .string()
      .trim()
      // The same rule as the server: separators only between letters or digits.
      .refine(
        (code) => !creating || (code.length <= CODE_MAX && isCode(code)),
        'admin.roles.errors.code',
      ),
    description: z.string().trim().max(500, 'admin.roles.errors.description'),
  })

type RoleFormValues = z.infer<ReturnType<typeof schema>>

export function RoleDialog({ role, source, open, onClose }: RoleDialogProps) {
  const { t } = useTranslation()
  const sourceId = useId()
  const { data: roles } = useQuery(allRolesQuery)
  const form = useForm<RoleFormValues>({
    resolver: zodResolver(schema(!role)),
    defaultValues: { sourceRoleId: '', name: '', code: '', description: '' },
    mode: 'onTouched',
  })
  const { control, reset } = form
  // Reading `dirtyFields` also makes the form keep track of them for `keepDirtyValues`.
  const edited = Object.keys(form.formState.dirtyFields).length > 0
  // When somebody else saves meanwhile, what was typed here stays.
  useEffect(() => {
    reset(
      {
        sourceRoleId: source?.id ?? '',
        name: role?.name ?? '',
        code: '',
        description: role?.description ?? '',
      },
      { keepDirtyValues: open },
    )
  }, [open, role, source, reset])

  const save = useChange({
    task: ({ name }: RoleFormValues) =>
      t(role ? 'admin.roles.updateTask' : 'admin.roles.createTask', { name }),
    run: ({ sourceRoleId, code, ...fields }: RoleFormValues) =>
      role ? updateRole(role, fields) : cloneRole({ sourceRoleId, code, ...fields }),
    onDone: onClose,
    onFieldErrors: (errors, code) => {
      // Only the code has to be unique, so the backend does not name the field.
      if (code === 'DUPLICATE_VALUE') {
        form.setError('code', { message: 'admin.roles.errors.duplicate' }, { shouldFocus: true })
        return true
      }
      const wrong = (['sourceRoleId', 'name', 'code', 'description'] as const).filter(
        (name) => errors[name],
      )
      for (const name of wrong) form.setError(name, { message: errors[name]?.[0] })
      return wrong.length > 0
    },
  })

  return (
    <FitDialog
      open={open}
      title={t(role ? 'admin.roles.editTitle' : 'admin.roles.createTitle')}
      description={role ? undefined : t('admin.roles.createHint')}
      confirm={t(role ? 'admin.save' : 'admin.roles.create')}
      pending={save.isPending}
      edited={edited}
      onSubmit={() => void form.handleSubmit((values) => save.mutate(values))()}
      onClose={onClose}
    >
      <div className={styles.fields}>
        {!role && (
          <Controller
            control={control}
            name="sourceRoleId"
            render={({ field, fieldState }) => (
              <div>
                <label className={styles.label} htmlFor={sourceId}>
                  {t('admin.roles.source')}
                </label>
                <Select
                  {...field}
                  id={sourceId}
                  className={styles.select}
                  value={field.value || undefined}
                  placeholder={t('admin.roles.chooseSource')}
                  status={fieldState.error ? 'error' : ''}
                  options={roles?.items.map(({ id, name }) => ({ value: id, label: name }))}
                />
                <Note
                  id={`${sourceId}-note`}
                  error={fieldState.error?.message && t(fieldState.error.message)}
                />
              </div>
            )}
          />
        )}
        <FormField control={control} name="name" label={t('admin.roles.name')} autoComplete="off" />
        {!role && (
          <FormField
            control={control}
            name="code"
            label={t('admin.roles.code')}
            hint={t('admin.roles.codeHint')}
            drop={NOT_CODE}
            maxLength={CODE_MAX}
            autoComplete="off"
          />
        )}
        <FormField
          control={control}
          name="description"
          label={t('admin.roles.description')}
          autoComplete="off"
        />
      </div>
    </FitDialog>
  )
}
