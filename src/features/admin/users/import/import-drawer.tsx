import { DownloadOutlined } from '@ant-design/icons'
import { useMutation } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SideDrawer } from '@/features/admin/details/side-drawer'
import { explain, useChange } from '@/features/admin/forms/use-change'
import { saveFile } from '@/features/admin/save-file'
import { ApiError } from '@/shared/http'
import { Loader } from '@/shared/loader/loader'
import { useToast } from '@/shared/toast/toast-context'
import styles from './import-drawer.module.css'
import { DropZone, FileRow } from './import-file'
import { ImportProgress, People, WrongCells, type RowError } from './import-results'
import { downloadImportTemplate, importUsers } from '@/features/admin/users/users-api'

/** Same limit as the backend. */
const MAX_BYTES = 2 * 1024 * 1024

const rowErrorsOf = (error: unknown): RowError[] =>
  error instanceof ApiError ? ((error.problem as { rowErrors?: RowError[] }).rowErrors ?? []) : []

type ImportDrawerProps = { open: boolean; onClose: () => void }

/** Choose a file, see who would be added or which cells are wrong, then create them all. */
export function ImportDrawer({ open, onClose }: ImportDrawerProps) {
  const { t } = useTranslation()
  const [file, setFile] = useState<File>()
  const [refused, setRefused] = useState<string>()

  const check = useMutation({ mutationFn: (chosen: File) => importUsers(chosen, true) })
  const create = useChange({
    task: () => t('admin.users.import.task', { count: check.data?.total ?? 0 }),
    run: (chosen: File) => importUsers(chosen, false),
  })

  const clear = () => {
    setFile(undefined)
    setRefused(undefined)
    check.reset()
    create.reset()
  }
  const choose = (chosen: File | undefined) => {
    if (!chosen || create.isPending) return
    clear()
    setFile(chosen)
    if (!/\.xlsx$/i.test(chosen.name)) setRefused(t('admin.users.import.wrongType'))
    else if (chosen.size === 0) setRefused(t('admin.users.import.empty'))
    else if (chosen.size > MAX_BYTES) setRefused(t('admin.users.import.tooLarge'))
    else check.mutate(chosen)
  }
  const close = () => {
    onClose()
    clear()
  }

  const rowErrors = rowErrorsOf(check.error)
  const problem =
    refused ??
    (rowErrors.length > 0
      ? t('admin.users.import.wrongCells', { count: rowErrors.length })
      : check.error
        ? explain(check.error, t)
        : undefined)
  const imported = create.data

  return (
    <SideDrawer
      open={open}
      title={t('admin.users.import.title')}
      onClose={close}
      closeOnOutside={!check.data || imported !== undefined}
      footer={
        imported ? (
          <Button block onClick={close}>
            {t('admin.close')}
          </Button>
        ) : (
          <>
            <TemplateButton />
            <span className={styles.space} />
            <Button
              type="primary"
              disabled={!check.data || check.data.total === 0}
              loading={create.isPending && { icon: <Loader /> }}
              onClick={() => file && create.mutate(file)}
            >
              {check.data
                ? t('admin.users.import.confirm', { count: check.data.total })
                : t('admin.users.create')}
            </Button>
          </>
        )
      }
    >
      {imported?.id ? (
        <ImportProgress id={imported.id} />
      ) : (
        <>
          <DropZone onChoose={choose} />
          {file && (
            <FileRow
              file={file}
              problem={problem}
              checking={check.isPending}
              onRemove={create.isPending ? undefined : clear}
            />
          )}
          {rowErrors.length > 0 && <WrongCells errors={rowErrors} />}
          {check.data && <People result={check.data} />}
        </>
      )}
    </SideDrawer>
  )
}

function TemplateButton() {
  const { t } = useTranslation()
  const toast = useToast()
  const download = useMutation({
    mutationFn: downloadImportTemplate,
    onSuccess: (template) => saveFile(template, 'mau-nhap-nguoi-dung.xlsx'),
    onError: (error) =>
      toast.error(t('admin.users.import.template'), { error, reason: explain(error, t) }),
  })
  return (
    <Button
      icon={<DownloadOutlined aria-hidden />}
      loading={download.isPending && { icon: <Loader /> }}
      onClick={() => download.mutate()}
    >
      {t('admin.users.import.template')}
    </Button>
  )
}
