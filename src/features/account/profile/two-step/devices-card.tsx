import { useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DeviceList, useDeviceName } from '@/features/account/profile/devices/device-list'
import { ProfileCard } from '@/features/account/profile/profile-card'
import { FitDialog } from '@/features/admin/forms/fit-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { formatDate } from '@/shared/date'
import { forgetDevices, twoStepQuery, type TrustedDevice } from './two-step-api'
import styles from './two-step.module.css'

/** Browsers that skip the emailed code for 30 days. */
export function DevicesCard({ devices }: { devices: TrustedDevice[] }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const nameOf = useDeviceName()
  /** Empty means all of them. */
  const [device, setDevice] = useState<TrustedDevice>()
  const [asking, setAsking] = useState(false)
  const ask = (one?: TrustedDevice) => {
    setDevice(one)
    setAsking(true)
  }
  const title = device
    ? t('me.devices.forgetOne', { name: nameOf(device) })
    : t('me.devices.forgetAll')

  const forget = useChange({
    task: title,
    run: forgetDevices,
    onDone: () => {
      setAsking(false)
      void client.invalidateQueries(twoStepQuery)
    },
  })

  return (
    <ProfileCard title={t('me.devices.title')} description={t('me.devices.description')}>
      {devices.length === 0 ? (
        <p className={styles.empty}>{t('me.devices.empty')}</p>
      ) : (
        <DeviceList
          devices={devices}
          noteOf={({ createdAt, expiresAt }) =>
            t('me.devices.until', { from: formatDate(createdAt), to: formatDate(expiresAt) })
          }
          action={{
            label: t('me.devices.forget'),
            labelOf: (name) => t('me.devices.forgetOne', { name }),
            run: ask,
          }}
        >
          {devices.length > 1 && <Button onClick={() => ask()}>{t('me.devices.forgetAll')}</Button>}
        </DeviceList>
      )}
      <FitDialog
        open={asking}
        title={t('me.devices.ask', { task: title })}
        description={t('me.devices.effect')}
        confirm={t('me.devices.forget')}
        pending={forget.isPending}
        onSubmit={() => forget.mutate(device)}
        onClose={() => setAsking(false)}
      />
    </ProfileCard>
  )
}
