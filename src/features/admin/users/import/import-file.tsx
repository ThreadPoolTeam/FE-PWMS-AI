import {
  CheckCircleOutlined,
  CloseOutlined,
  CloudUploadOutlined,
  FileExcelOutlined,
} from '@ant-design/icons'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader } from '@/shared/loader/loader'
import styles from './import-file.module.css'

export function DropZone({ onChoose }: { onChoose: (file: File | undefined) => void }) {
  const { t } = useTranslation()
  const [over, setOver] = useState(false)

  return (
    <label className={styles.drop} data-over={over}>
      {/* Covers the whole box, so the browser itself takes files dropped anywhere on it. */}
      <input
        type="file"
        accept=".xlsx"
        onDragEnter={() => setOver(true)}
        onDragLeave={() => setOver(false)}
        onDrop={() => setOver(false)}
        onChange={(event) => {
          onChoose(event.target.files?.[0])
          // Lets the same file be chosen again after it was corrected.
          event.target.value = ''
        }}
      />
      <CloudUploadOutlined aria-hidden />
      <b>{t('admin.users.import.drop')}</b>
      <span>{t('admin.users.import.limits')}</span>
    </label>
  )
}

type FileRowProps = {
  file: File
  problem?: string
  checking: boolean
  onRemove?: () => void
}

export function FileRow({ file, problem, checking, onRemove }: FileRowProps) {
  const { t } = useTranslation()
  const size = t('admin.users.import.size', { size: Math.max(1, Math.round(file.size / 1024)) })
  return (
    <div className={styles.file} data-wrong={problem !== undefined}>
      <FileExcelOutlined aria-hidden />
      <span role={problem ? 'alert' : 'status'}>
        <b>{file.name}</b>
        <small>{problem ?? (checking ? t('admin.users.import.checking') : size)}</small>
      </span>
      {checking && <Loader />}
      {!checking && !problem && <CheckCircleOutlined className={styles.good} aria-hidden />}
      <Button
        type="text"
        size="small"
        icon={<CloseOutlined aria-hidden />}
        aria-label={t('admin.users.import.remove', { name: file.name })}
        disabled={!onRemove}
        onClick={onRemove}
      />
    </div>
  )
}
