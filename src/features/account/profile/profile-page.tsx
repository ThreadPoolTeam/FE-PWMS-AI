import { IdcardOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/features/admin/list/page-header'
import { profileQuery } from '@/shared/profile'
import { SessionsCard } from './devices/sessions-card'
import { TwoStepCard } from './two-step/two-step-card'
import { AboutCard } from './about-card'
import { PasswordCard } from './password-card'
import styles from './profile-page.module.css'

export function ProfilePage() {
  const { t } = useTranslation()
  // Already there, because the frame around every page waits for it.
  const { data: profile } = useQuery(profileQuery)
  if (!profile) return null

  return (
    <>
      <PageHeader title={t('menu.me')} icon={<IdcardOutlined />} note={t('me.description')} />
      <div className={styles.columns}>
        <div>
          <AboutCard profile={profile} />
          <SessionsCard />
          <TwoStepCard email={profile.email} />
        </div>
        <PasswordCard profile={profile} />
      </div>
    </>
  )
}
