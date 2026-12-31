import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'

type EyeButtonProps = { shown: boolean; onToggle: () => void; className?: string }

export function EyeButton({ shown, onToggle, className }: EyeButtonProps) {
  const { t } = useTranslation()
  return (
    <Button
      type="text"
      size="small"
      className={className}
      // The icon shows the current state: an open eye means the password is visible.
      icon={shown ? <EyeOutlined aria-hidden /> : <EyeInvisibleOutlined aria-hidden />}
      aria-label={t(shown ? 'login.hidePassword' : 'login.showPassword')}
      onClick={onToggle}
    />
  )
}
