import { CloseOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import styles from './filter-chips.module.css'
import { labelOf, toggled, type FilterGroup, type FilterValues } from './filter-group'

type FilterChipsProps = {
  groups: FilterGroup[]
  values: FilterValues
  /** Conditions that are not in the menu, with the names that one removes. */
  more?: { label: string; clears: string[] }[]
  onChange: (values: FilterValues) => void
}

const none = (names: string[]): FilterValues => Object.fromEntries(names.map((name) => [name, []]))

/** What the list is limited to right now. Takes no room when that is nothing. */
export function FilterChips({ groups, values, more = [], onChange }: FilterChipsProps) {
  const { t } = useTranslation()
  const chips = [
    ...groups.flatMap((group) =>
      (values[group.name] ?? []).map((value) => ({
        key: `${group.name}=${value}`,
        label: labelOf(group, value) ?? group.label,
        rest: { [group.name]: toggled(values, group.name, value)[group.name] ?? [] },
      })),
    ),
    ...more.map(({ label, clears }) => ({ key: clears.join(), label, rest: none(clears) })),
  ]
  if (chips.length === 0) return null

  return (
    <div className={styles.chips}>
      {chips.map(({ key, label, rest }) => (
        <span key={key}>
          <b title={label}>{label}</b>
          <button
            type="button"
            aria-label={t('admin.filter.remove', { name: label })}
            onClick={() => onChange(rest)}
          >
            <CloseOutlined aria-hidden />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <Button
          type="text"
          size="small"
          onClick={() =>
            onChange(
              none([...groups.map(({ name }) => name), ...more.flatMap(({ clears }) => clears)]),
            )
          }
        >
          {t('admin.filter.clear')}
        </Button>
      )}
    </div>
  )
}
