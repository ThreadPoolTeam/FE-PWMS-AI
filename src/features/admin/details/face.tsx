import { RobotOutlined } from '@ant-design/icons'
import styles from './face.module.css'
import { Avatar } from './person'

/** Who did something. Nobody means the system did it by itself. */
export function Face({ name, failed = false }: { name: string | null; failed?: boolean }) {
  return (
    <span className={styles.face} data-failed={failed} aria-hidden>
      {name ? (
        <Avatar name={name} />
      ) : (
        <span className={styles.system}>
          <RobotOutlined />
        </span>
      )}
    </span>
  )
}
