import { AudioMutedOutlined, SoundOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import { useTranslation } from 'react-i18next'
import { setSoundEnabled, useSoundEnabled } from './sound'

export function SoundButton() {
  const { t } = useTranslation()
  const enabled = useSoundEnabled()
  const label = t(enabled ? 'sound.mute' : 'sound.unmute')

  return (
    <Tooltip title={label}>
      <Button
        type="text"
        icon={enabled ? <SoundOutlined aria-hidden /> : <AudioMutedOutlined aria-hidden />}
        aria-label={label}
        onClick={() => setSoundEnabled(!enabled)}
      />
    </Tooltip>
  )
}
