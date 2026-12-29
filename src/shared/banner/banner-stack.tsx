import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Banner, type BannerProps } from './banner'
import styles from './banner.module.css'

type BannerStackProps = {
  /** Most serious first. Only the first one is readable until the stack is opened. */
  banners: (BannerProps & { id: string })[]
}

export function BannerStack({ banners }: BannerStackProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <div>
      <ul className={styles.stack} data-open={open}>
        {banners.map(({ id, ...banner }, index) => (
          <li key={id} inert={!open && index > 0} style={{ '--index': index } as CSSProperties}>
            <Banner {...banner} />
          </li>
        ))}
      </ul>
      {banners.length > 1 && (
        <Button
          type="text"
          size="small"
          icon={open ? <UpOutlined aria-hidden /> : <DownOutlined aria-hidden />}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? t('banner.less') : t('banner.more', { count: banners.length - 1 })}
        </Button>
      )}
    </div>
  )
}
