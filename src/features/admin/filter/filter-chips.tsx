import { CloseOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import styles from './filter-chips.module.css'
import { labelOf, type FilterGroup, type FilterValues } from './filter-group'

type FilterChipsProps = {
  groups: FilterGroup[]
  values: FilterValues
  /** Conditions that come from a link and are not in the menu. */
  more?: { name: string; label: string }[]
  onChange: (values: FilterValues) => void
}

/** What the list is limited to right now. Takes no room when that is nothing. */
export function FilterChips({ groups, values, more = [], onChange }: FilterChipsProps) {
  const { t } = useTranslation()
  const chips = [
    ...groups
      .filter(({ name }) => values[name])
      .map((group) => ({
        name: group.name,
        label: labelOf(group, values[group.name] ?? '') ?? group.label,
      })),
    ...more,
  ]
  if (chips.length === 0) return null

  return (
    <div className={styles.chips}>
      {chips.map(({ name, label }) => (
        <span key={name}>
          {label}
          <button
            type="button"
            aria-label={t('admin.filter.remove', { name: label })}
            onClick={() => onChange({ [name]: '' })}
          >
            <CloseOutlined aria-hidden />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <Button
          type="text"
          size="small"
          onClick={() => onChange(Object.fromEntries(chips.map(({ name }) => [name, ''])))}
        >
          {t('admin.filter.clear')}
        </Button>
      )}
    </div>
  )
}
