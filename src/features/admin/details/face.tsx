import { RobotOutlined } from '@ant-design/icons'
import styles from './face.module.css'
import { Avatar } from './person'

type FaceProps = { name: string | null; failed?: boolean; size?: 'small' | 'normal' }

/** Who did something. Nobody means the system did it by itself. */
export function Face({ name, failed = false, size = 'normal' }: FaceProps) {
  return (
    <span className={styles.face} data-failed={failed} aria-hidden>
      {name ? (
        <Avatar name={name} size={size} />
      ) : (
        <span className={styles.system} data-size={size} data-face>
          <RobotOutlined />
        </span>
      )}
    </span>
  )
}
