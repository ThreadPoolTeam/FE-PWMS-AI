import { useTranslation } from 'react-i18next'
import { Facts } from '@/features/admin/details/facts'
import { Card } from '@/features/admin/list/card'
import type { Profile } from '@/shared/profile'
import { Phone } from './phone'
import { Picture } from './picture'
import styles from './profile-page.module.css'

export function AboutCard({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const roles = profile.roles.filter(({ isActive }) => isActive).map(({ name }) => name)
  return (
    <Card label={t('me.about.title')}>
      <div className={styles.body}>
        <Picture profile={profile} />
        <Facts
          items={[
            { label: t('admin.users.email'), value: profile.email },
            { label: t('admin.users.employeeCode'), value: profile.employeeCode },
            { label: t('admin.users.department'), value: profile.department },
            { label: t('admin.users.roles'), value: roles.join(', ') },
            { label: t('admin.users.phoneNumber'), value: <Phone profile={profile} /> },
          ]}
        />
      </div>
      <p className={styles.note}>{t('me.about.note')}</p>
    </Card>
  )
}
