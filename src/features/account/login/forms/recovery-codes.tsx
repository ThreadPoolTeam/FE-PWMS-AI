import { CopyOutlined, DownloadOutlined } from '@ant-design/icons'
import { Button, Checkbox } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { saveFile } from '@/shared/save-file'
import { useToast } from '@/shared/toast/toast-context'
import styles from './recovery-codes.module.css'

type RecoveryCodesProps = { codes: string[]; email: string; onDone: () => void }

/** The backend shows these once, so nobody goes on before saying they are kept. */
export function RecoveryCodes({ codes, email, onDone }: RecoveryCodesProps) {
  const { t } = useTranslation()
  const toast = useToast()
  const [kept, setKept] = useState(false)
  const [done, setDone] = useState(false)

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
    <AuthCard title={t('recoveryCodes.title')} description={t('recoveryCodes.description')}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          if (!kept || done) return
          setDone(true)
          onDone()
        }}
      >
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
        <Checkbox checked={kept} onChange={(event) => setKept(event.target.checked)}>
          {t('recoveryCodes.kept')}
        </Checkbox>
        <SubmitButton
          label={t('recoveryCodes.next')}
          pending={false}
          done={done}
          disabled={!kept}
        />
      </form>
    </AuthCard>
  )
}
