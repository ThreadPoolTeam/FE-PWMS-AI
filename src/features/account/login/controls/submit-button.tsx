import { Button } from 'antd'
import { Loader } from '@/shared/loader/loader'
import styles from './submit-button.module.css'

type SubmitButtonProps = { label: string; pending: boolean; done?: boolean; disabled?: boolean }

/** Shows the loader while sending, then a tick that draws itself. */
export function SubmitButton({ label, pending, done = false, disabled }: SubmitButtonProps) {
  return (
    <Button
      type="primary"
      size="large"
      htmlType="submit"
      block
      disabled={disabled}
      loading={pending && { icon: <Loader /> }}
      icon={
        done && (
          <svg className={styles.tick} viewBox="0 0 16 16" aria-hidden>
            <path d="M3.5 8.5l3 3L12.5 5" pathLength={1} />
          </svg>
        )
      }
    >
      {label}
    </Button>
  )
}
