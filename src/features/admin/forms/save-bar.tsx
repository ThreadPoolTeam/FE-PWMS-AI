import { CheckOutlined, UndoOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { use } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { HeaderSlot } from '@/shared/header-slot'
import { Loader } from '@/shared/loader/loader'
import { LeaveGuard } from './leave-guard'
import styles from './save-bar.module.css'

type SaveBarProps = {
  /** Shows only when there is something to save. */
  changes: number
  note: string
  /** Something on the page has to be put right first. */
  blocked?: boolean
  pending?: boolean
  onDiscard: () => void
  onSave: () => void
}

/** Sits in the header of the app, always in sight and never on top of the page. */
export function SaveBar(props: SaveBarProps) {
  const { changes, note, blocked = false, pending = false, onDiscard, onSave } = props
  const { t } = useTranslation()
  const slot = use(HeaderSlot)
  if (changes === 0) return null

  const bar = (
    <div className={styles.bar} data-blocked={blocked}>
      <output>{note}</output>
      <Button
        type="text"
        size="small"
        className={styles.discard}
        icon={<UndoOutlined aria-hidden />}
        aria-label={t('admin.discard')}
        title={t('admin.discard')}
        disabled={pending}
        onClick={onDiscard}
      />
      <Button
        size="small"
        className={styles.save}
        icon={<CheckOutlined aria-hidden />}
        disabled={blocked}
        loading={pending && { icon: <Loader /> }}
        onClick={onSave}
      >
        {t('admin.save')}
      </Button>
    </div>
  )
  return (
    <>
      {slot ? createPortal(bar, slot) : bar}
      <LeaveGuard />
    </>
  )
}
