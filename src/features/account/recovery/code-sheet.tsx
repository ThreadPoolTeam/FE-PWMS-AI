import { CopyOutlined, DownloadOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { saveFile } from '@/shared/save-file'
import { useToast } from '@/shared/toast/toast-context'
import styles from './code-sheet.module.css'

/** Recovery codes with two ways to keep them, because the backend shows them only once. */
export function CodeSheet({ codes, email }: { codes: string[]; email: string }) {
  const { t } = useTranslation()
  const toast = useToast()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codes.join('\n'))
      toast.success(t('recoveryCodes.copied'))
    } catch (error) {
      toast.error(t('recoveryCodes.copy'), { error, reason: t('recoveryCodes.copyFailed') })
    }
  }
  const download = () => {
    const text = [t('recoveryCodes.fileTitle', { email }), '', ...codes, ''].join('\r\n')
    saveFile(new Blob([text], { type: 'text/plain;charset=utf-8' }), t('recoveryCodes.fileName'))
  }

  return (
    <>
      <ul className={styles.codes} aria-label={t('recoveryCodes.list')}>
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className={styles.actions}>
        <Button icon={<CopyOutlined aria-hidden />} onClick={() => void copy()}>
          {t('recoveryCodes.copy')}
        </Button>
        <Button icon={<DownloadOutlined aria-hidden />} onClick={download}>
          {t('recoveryCodes.download')}
        </Button>
      </div>
    </>
  )
}
