import { CloseOutlined, SearchOutlined } from '@ant-design/icons'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Button, Input } from 'antd'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ADMIN_KEY } from '@/features/admin/forms/use-change'
import {
  includesText,
  labelOf,
  optionsOf,
  type FilterGroup,
  type FilterOption,
  type FilterValues,
} from './filter-group'
import type { FilterMenuProps } from './filter-menu'
import styles from './filter-panel.module.css'
import { useSettled } from './use-settled'

type FilterPanelProps = FilterMenuProps & { onCancel: () => void }

/** Fewer choices than this are all in sight, so searching them would only add a field. */
const SEARCH_FROM = 9

const trimmed = (values: FilterValues): FilterValues =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]))

/** Conditions at the left, their choices in the middle, everything chosen at the right. */
export function FilterPanel(props: FilterPanelProps) {
  const { groups, values, total, show, onApply, onCancel } = props
  const { t } = useTranslation()
  const id = useId()
  const [draft, setDraft] = useState(values)
  const [active, setActive] = useState(
    () => (groups.find(({ name }) => values[name]) ?? groups[0])?.name,
  )
  const [typed, setTyped] = useState('')
  /** Names of what was chosen here. A later search may no longer bring them. */
  const [names, setNames] = useState<Record<string, string>>({})
  const tabs = useRef<HTMLDivElement>(null)
  useEffect(() => {
    tabs.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus()
  }, [])

  const asked = useSettled(draft)
  const { data } = useQuery({
    queryKey: [ADMIN_KEY, 'filter-total', ...total.key, asked],
    queryFn: () => total.load(trimmed(asked)),
    placeholderData: keepPreviousData,
  })

  const group = groups.find(({ name }) => name === active)
  const chosen = groups.filter(({ name }) => draft[name])
  const searchable =
    groups.some(({ onSearch }) => onSearch) || groups.flatMap(optionsOf).length >= SEARCH_FROM
  const choose = (name: string, value: string, label = value) => {
    setDraft({ ...draft, [name]: value })
    setNames({ ...names, [value]: label })
  }
  const search = (text: string) => {
    setTyped(text)
    for (const { onSearch } of groups) onSearch?.(text.trim())
  }
  const activate = (name: string) => {
    setActive(name)
    search('')
  }

  const moveTab = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const at = groups.findIndex(({ name }) => name === active)
    const next = groups[(at + step + groups.length) % groups.length]
    if (!next) return
    activate(next.name)
    tabs.current?.querySelector<HTMLElement>(`[data-name="${next.name}"]`)?.focus()
  }

  return (
    <dialog open className={styles.dialog} aria-label={t('admin.filter.open')}>
      <form
        className={styles.panel}
        onSubmit={(event) => {
          event.preventDefault()
          onApply(trimmed(draft))
        }}
      >
        <div className={styles.groups}>
          <h2>{t('admin.filter.open')}</h2>
          <div
            ref={tabs}
            role="tablist"
            tabIndex={-1}
            aria-orientation="vertical"
            aria-label={t('admin.filter.conditions')}
            onKeyDown={moveTab}
          >
            {groups.map(({ name, label, icon }) => (
              <button
                key={name}
                type="button"
                role="tab"
                data-name={name}
                aria-selected={name === active && !typed}
                aria-controls={`${id}-choices`}
                tabIndex={name === active ? 0 : -1}
                onClick={() => activate(name)}
              >
                {icon}
                {label}
                {draft[name] && <i aria-hidden />}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.middle}>
          {searchable ? (
            <Input
              className={styles.find}
              variant="borderless"
              prefix={<SearchOutlined aria-hidden />}
              placeholder={t('admin.filter.find')}
              aria-label={t('admin.filter.find')}
              maxLength={100}
              value={typed}
              onChange={(event) => search(event.target.value)}
              onPressEnter={(event) => event.preventDefault()}
            />
          ) : (
            <h3>{group?.label}</h3>
          )}
          <div className={styles.choices} id={`${id}-choices`} role="tabpanel" key={active}>
            {typed ? (
              <Found groups={groups} typed={typed} draft={draft} onChoose={choose} />
            ) : (
              group && <Choices group={group} draft={draft} onChoose={choose} />
            )}
          </div>
        </div>

        <div className={styles.chosen}>
          <h3>
            {chosen.length
              ? t('admin.filter.chosen', { count: chosen.length })
              : t('admin.filter.nothing')}
          </h3>
          <dl>
            {chosen.map((item) => {
              const value = draft[item.name] ?? ''
              const label = labelOf(item, value) ?? names[value] ?? t('admin.missing')
              return (
                <div key={item.name}>
                  <dt>{item.label}</dt>
                  <dd>
                    <span>{label}</span>
                    <Button
                      type="text"
                      size="small"
                      icon={<CloseOutlined aria-hidden />}
                      aria-label={t('admin.filter.remove', { name: label })}
                      onClick={() => choose(item.name, '')}
                    />
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>

        <footer>
          <Button
            type="text"
            disabled={chosen.length === 0}
            onClick={() => setDraft(Object.fromEntries(groups.map(({ name }) => [name, ''])))}
          >
            {t('admin.filter.reset')}
          </Button>
          <span />
          <Button onClick={onCancel}>{t('admin.cancel')}</Button>
          <Button type="primary" htmlType="submit">
            {data ? t(show, { count: data.totalCount }) : t('admin.filter.apply')}
          </Button>
        </footer>
      </form>
    </dialog>
  )
}

type ChoicesProps = {
  group: FilterGroup
  draft: FilterValues
  onChoose: (name: string, value: string, label?: string) => void
}

function Choices({ group, draft, onChoose }: ChoicesProps) {
  const { t } = useTranslation()
  const { name, label, text, sections = [] } = group
  if (text) {
    return (
      <Input
        className={styles.text}
        aria-label={label}
        placeholder={text.hint}
        maxLength={text.maxLength}
        value={draft[name]}
        onChange={(event) => onChoose(name, event.target.value)}
      />
    )
  }
  if (optionsOf(group).length === 0) return <p>{t('admin.filter.noMatch')}</p>
  return sections.map((section) => (
    <fieldset key={section.label ?? ''}>
      {section.label && <legend>{section.label}</legend>}
      {section.options.map((option) => (
        <Choice
          key={option.value}
          group={group}
          option={option}
          draft={draft}
          onChoose={onChoose}
        />
      ))}
    </fieldset>
  ))
}

/** Matches from every condition at once, so nobody has to know where a choice belongs. */
function Found({
  groups,
  typed,
  draft,
  onChoose,
}: Omit<ChoicesProps, 'group'> & {
  groups: FilterGroup[]
  typed: string
}) {
  const { t } = useTranslation()
  const found = groups
    .map((group) => ({
      group,
      // The backend already searched those, also by email and code.
      options: optionsOf(group).filter(
        ({ label }) => group.onSearch || includesText(label, typed.trim()),
      ),
    }))
    .filter(({ options }) => options.length > 0)

  if (found.length === 0) return <p>{t('admin.filter.noMatch')}</p>
  return found.map(({ group, options }) => (
    <fieldset key={group.name}>
      <legend>{group.label}</legend>
      {options.map((option) => (
        <Choice
          key={option.value}
          group={group}
          option={option}
          draft={draft}
          onChoose={onChoose}
        />
      ))}
    </fieldset>
  ))
}

/** One value per condition. Pressing the chosen one again turns the condition off. */
function Choice({ group, option, draft, onChoose }: ChoicesProps & { option: FilterOption }) {
  const on = draft[group.name] === option.value
  return (
    <label className={styles.choice}>
      <input
        type="checkbox"
        checked={on}
        onChange={() => onChoose(group.name, on ? '' : option.value, option.label)}
      />
      <i aria-hidden>
        <svg viewBox="0 0 16 16" width="16" height="16">
          <path d="M4 8.5l3 3L12.5 5.5" pathLength={1} />
        </svg>
      </i>
      {option.label}
      {option.note && <small>{option.note}</small>}
    </label>
  )
}
