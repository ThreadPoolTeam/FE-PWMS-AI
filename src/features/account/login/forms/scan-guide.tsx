import { QRCode, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import type { AppSetup } from '@/features/account/account-api'
import styles from './scan-guide.module.css'

/** Adds the account to the app on the phone, by camera or by typing the key. */
export function ScanGuide({ setup }: { setup: AppSetup }) {
  const { t } = useTranslation()
  return (
    <div className={styles.guide}>
      <figure aria-label={t('setup.qr')}>
        <QRCode type="svg" value={setup.setupUri} size={136} bordered={false} />
      </figure>
      <ol>
        <li>{t('setup.install')}</li>
        <li>{t('setup.add')}</li>
        <li>{t('setup.type')}</li>
      </ol>
      <p>
        {t('setup.noCamera')}{' '}
        <Typography.Text copyable={{ text: setup.secret }}>
          {setup.secret.match(/.{1,4}/g)?.join(' ')}
        </Typography.Text>
      </p>
    </div>
  )
}
