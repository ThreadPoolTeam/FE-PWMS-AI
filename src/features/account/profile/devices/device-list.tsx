import { DesktopOutlined, MobileOutlined, TabletOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'
import { readDevice } from './device'
import styles from './device-list.module.css'

const ICONS = {
  computer: <DesktopOutlined aria-hidden />,
  tablet: <TabletOutlined aria-hidden />,
  phone: <MobileOutlined aria-hidden />,
}

/** A new one is added at every login, so a list of all of them would fill the page. */
const SHOWN = 4

type Device = { id: string; userAgent: string | null; isCurrent: boolean }

export function useDeviceName() {
  const { t } = useTranslation()
  return ({ userAgent }: Pick<Device, 'userAgent'>) => {
    const { browser, system } = readDevice(userAgent)
    if (browser && system) return t('me.sessions.device', { browser, system })
    return browser ?? system ?? t('me.sessions.unknown')
  }
}

type DeviceListProps<T extends Device> = {
  devices: T[]
  noteOf: (device: T) => string
  /** The button of each row, with a longer name for people who hear the page. */
  action: { label: string; labelOf: (name: string) => string; run: (device: T) => void }
  /** Leaves the button out for the device this page is open on. */
  keepsCurrent?: boolean
  /** Goes next to the button that shows the whole list. */
  children?: ReactNode
}

export function DeviceList<T extends Device>(props: DeviceListProps<T>) {
  const { devices, noteOf, action, keepsCurrent = false, children } = props
  const { t } = useTranslation()
  const nameOf = useDeviceName()
  const [all, setAll] = useState(false)
  const tooMany = devices.length > SHOWN

  return (
    <>
      <ul className={styles.devices}>
        {devices.slice(0, all ? undefined : SHOWN).map((device) => (
          <li key={device.id}>
            <span className={styles.icon}>{ICONS[readDevice(device.userAgent).kind]}</span>
            <span className={styles.text}>
              <b>{nameOf(device)}</b>
              <small>{noteOf(device)}</small>
            </span>
            <span className={styles.end}>
              {device.isCurrent && <StatusTag tone="success">{t('me.sessions.current')}</StatusTag>}
              {!(device.isCurrent && keepsCurrent) && (
                <Button
                  size="small"
                  aria-label={action.labelOf(nameOf(device))}
                  onClick={() => action.run(device)}
                >
                  {action.label}
                </Button>
              )}
            </span>
          </li>
        ))}
      </ul>
      {(tooMany || children) && (
        <div className={styles.more}>
          {tooMany && (
            <Button aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? t('me.sessions.less') : t('me.sessions.all', { count: devices.length })}
            </Button>
          )}
          {children}
        </div>
      )}
    </>
  )
}
