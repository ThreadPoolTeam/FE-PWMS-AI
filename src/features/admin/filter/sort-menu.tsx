import { CheckOutlined, SortAscendingOutlined, SortDescendingOutlined } from '@ant-design/icons'
import { Dropdown } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BarButton } from './search-bar'
import styles from './sort-menu.module.css'

export type SortOption = {
  /** What the backend takes. A leading `-` turns the order around. */
  value: string
  label: string
}

type SortMenuProps = {
  /** The first one is how the list starts. */
  options: SortOption[]
  value: string
  /** Empty for the starting order, which keeps the URL short. */
  onChange: (value: string) => void
}

export function SortMenu({ options, value, onChange }: SortMenuProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [first] = options
  const chosen = options.find((option) => option.value === value) ?? first
  const Icon = chosen?.value.startsWith('-') ? SortDescendingOutlined : SortAscendingOutlined

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      menu={{
        className: styles.menu,
        items: options.map((option) => ({
          key: option.value,
          label: option.label,
          icon: <CheckOutlined aria-hidden data-on={option === chosen} />,
          'aria-current': option === chosen || undefined,
        })),
        onClick: ({ key }) => onChange(key === first?.value ? '' : key),
      }}
    >
      <BarButton
        icon={<Icon aria-hidden />}
        label={t('admin.sort.open', { name: chosen?.label.toLowerCase() })}
        active={chosen !== first}
        aria-haspopup="menu"
        aria-expanded={open}
      />
    </Dropdown>
  )
}
