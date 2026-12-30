import { CloseOutlined, SearchOutlined } from '@ant-design/icons'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Button, Input } from 'antd'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ADMIN_KEY } from '@/features/admin/forms/use-change'
import { Tick } from '@/shared/tick/tick'
import {
  countOf,
  includesText,
  labelOf,
  optionsOf,
  toggled,
  type FilterGroup,
  type FilterOption,
  type FilterValues,
} from './filter-group'
import type { FilterMenuProps } from './filter-menu'
import styles from './filter-panel.module.css'
import { useSettled } from '@/features/admin/filter/use-settled'

type FilterPanelProps = FilterMenuProps & { onCancel: () => void }

/** Fewer choices than this are all in sight, so searching them would only add a field. */
const SEARCH_FROM = 9

/** Conditions at the left, their choices in the middle, everything chosen at the right. */
export function FilterPanel(props: FilterPanelProps) {
  const { groups, values, total, show, onApply, onCancel } = props
  const { t } = useTranslation()
  const id = useId()
  const [draft, setDraft] = useState(values)
  const [active, setActive] = useState(
    () => (groups.find(({ name }) => values[name]?.length) ?? groups[0])?.name,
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
    queryFn: () => total.load(asked),
    placeholderData: keepPreviousData,
  })

  const group = groups.find(({ name }) => name === active)
  const count = countOf(draft)
  const searchable =
    groups.some(({ onSearch }) => onSearch) || groups.flatMap(optionsOf).length >= SEARCH_FROM
  const choose = (name: string, { value, label }: FilterOption) => {
    setDraft(toggled(draft, name, value))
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
          onApply(draft)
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
                {Boolean(draft[name]?.length) && (
                  <b key={draft[name]?.length} data-motion="pop" aria-hidden>
                    {draft[name]?.length}
                  </b>
                )}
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
          <h3>{count ? t('admin.filter.chosen', { count }) : t('admin.filter.nothing')}</h3>
          <dl>
            {groups
              .filter(({ name }) => draft[name]?.length)
              .map((item) => (
                <div key={item.name}>
                  <dt>{item.label}</dt>
                  {draft[item.name]?.map((value) => {
                    const label = labelOf(item, value) ?? names[value] ?? t('admin.missing')
                    return (
                      <dd key={value} data-motion="rise">
                        <span title={label}>{label}</span>
                        <Button
                          type="text"
                          size="small"
                          icon={<CloseOutlined aria-hidden />}
                          aria-label={t('admin.filter.remove', { name: label })}
                          onClick={() => choose(item.name, { value, label })}
                        />
                      </dd>
                    )
                  })}
                </div>
              ))}
          </dl>
        </div>

        <footer>
          <Button
            type="text"
            disabled={count === 0}
            onClick={() => setDraft(Object.fromEntries(groups.map(({ name }) => [name, []])))}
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
  onChoose: (name: string, option: FilterOption) => void
}

function Choices({ group, draft, onChoose }: ChoicesProps) {
  const { t } = useTranslation()
  if (optionsOf(group).length === 0) return <p>{t('admin.filter.noMatch')}</p>
  return group.sections.map((section) => (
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

type FoundProps = Omit<ChoicesProps, 'group'> & { groups: FilterGroup[]; typed: string }

/** Matches from every condition at once, so nobody has to know where a choice belongs. */
function Found({ groups, typed, draft, onChoose }: FoundProps) {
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

function Choice({ group, option, draft, onChoose }: ChoicesProps & { option: FilterOption }) {
  const on = draft[group.name]?.includes(option.value) ?? false
  return (
    <label className={styles.choice}>
      <input type="checkbox" checked={on} onChange={() => onChoose(group.name, option)} />
      <Tick on={on} />
      {option.label}
      {option.note && <small>{option.note}</small>}
    </label>
  )
}
