import { CloseOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import styles from './filter-chips.module.css'
import { labelOf, type FilterGroup, type FilterValues } from './filter-group'

type FilterChipsProps = {
  groups: FilterGroup[]
  values: FilterValues
  /** Conditions that are not in the menu, with the values that one removes. */
  more?: { label: string; clears: string[] }[]
  onChange: (values: FilterValues) => void
}

/** What the list is limited to right now. Takes no room when that is nothing. */
export function FilterChips({ groups, values, more = [], onChange }: FilterChipsProps) {
  const { t } = useTranslation()
  const chips = [
    ...groups
      .filter(({ name }) => values[name])
      .map((group) => ({
        clears: [group.name],
        label: labelOf(group, values[group.name] ?? '') ?? group.label,
      })),
    ...more,
  ]
  if (chips.length === 0) return null
  const remove = (names: string[]) => onChange(Object.fromEntries(names.map((name) => [name, ''])))

  return (
    <div className={styles.chips}>
      {chips.map(({ label, clears }) => (
        <span key={clears.join()}>
          {label}
          <button
            type="button"
            aria-label={t('admin.filter.remove', { name: label })}
            onClick={() => remove(clears)}
          >
            <CloseOutlined aria-hidden />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <Button
          type="text"
          size="small"
          onClick={() => remove(chips.flatMap(({ clears }) => clears))}
        >
          {t('admin.filter.clear')}
        </Button>
      )}
    </div>
  )
}
