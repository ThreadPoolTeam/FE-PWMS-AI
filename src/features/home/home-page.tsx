import { Typography } from 'antd'
import { useTranslation } from 'react-i18next'

/** Temporary landing page. Replace with the role-based home pages (SCR-09-H, 19-H, 24-H, 34-H). */
export function HomePage() {
  const { t } = useTranslation()

  return (
    <>
      <Typography.Title level={2}>{t('home.title')}</Typography.Title>
      <Typography.Paragraph>{t('home.description')}</Typography.Paragraph>
    </>
  )
}
