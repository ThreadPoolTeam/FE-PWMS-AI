import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { LoadFailed, ProfileCard } from '@/features/account/profile/profile-card'
import { DevicesCard } from './devices-card'
import { RecoveryCard } from './recovery-card'
import { twoStepQuery } from './two-step-api'

/** People with emailed codes have remembered devices, administrators have recovery codes. */
export function TwoStepCard({ email }: { email: string }) {
  const { t } = useTranslation()
  const query = useQuery(twoStepQuery)
  if (query.isError && !query.data) {
    return (
      <ProfileCard title={t('me.twoStep')}>
        <LoadFailed query={query} />
      </ProfileCard>
    )
  }
  const { method, recoveryCodesLeft, devices } = query.data ?? {}
  if (method === 'EMAIL' && devices) return <DevicesCard devices={devices} />
  if (method === 'APP') return <RecoveryCard email={email} left={recoveryCodesLeft ?? 0} />
  return null
}
