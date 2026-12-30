import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Modal, type InputRef, Input } from 'antd'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Avatar } from '@/features/admin/details/people/person'
import { includesText } from '@/features/admin/filter/conditions/filter-group'
import { useSettled } from '@/features/admin/filter/use-settled'
import { usersQuery } from '@/features/admin/users/users-api'
import { can, profileQuery } from '@/shared/profile'
import styles from './quick-search.module.css'
import type { NavItem } from './sidebar'

type Result = { key: string; path: string; icon: ReactNode; label: string; note?: string }
type QuickSearchProps = { open: boolean; onClose: () => void; pages: NavItem[] }

const PEOPLE = 6

/** Jumps to a page or a person from anywhere, without leaving the keyboard. */
export function QuickSearch({ open, onClose, pages }: QuickSearchProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const field = useRef<InputRef>(null)
  const [typed, setTyped] = useState('')
  const found = useRef<HTMLDivElement>(null)
  const search = useSettled(typed.trim())
  const { data: profile } = useQuery(profileQuery)
  const { data: people, isFetching } = useQuery({
    ...usersQuery({ search, page: 1, pageSize: PEOPLE }),
    enabled: open && search !== '' && can(profile, 'USER_MANAGE'),
  })

  const groups: { label: string; results: Result[] }[] = [
    {
      label: t('quickSearch.pages'),
      results: pages
        .filter(({ label }) => includesText(label, typed.trim()))
        .map(({ path, icon, label, group }) => ({ key: path, path, icon, label, note: group })),
    },
    {
      label: t('quickSearch.people'),
      results:
        typed.trim() && search && people
          ? people.items.map((user) => ({
              key: user.id,
              path: `/system/users?open=${user.id}`,
              icon: <Avatar name={user.fullName} userId={user.hasAvatar ? user.id : undefined} />,
              label: user.fullName,
              note: `${user.employeeCode}, ${user.department}`,
            }))
          : [],
    },
  ].filter(({ results }) => results.length > 0)
  const [first] = groups.flatMap(({ results }) => results)

  const go = (result: Result | undefined) => {
    if (!result) return
    onClose()
    void navigate(result.path)
  }
  /** The arrow keys walk through the results, and up from the first one goes back to typing. */
  const walk = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const buttons = [...(found.current?.querySelectorAll('button') ?? [])]
    const next = buttons.findIndex((button) => button === document.activeElement) + step
    if (next < 0) field.current?.focus()
    else buttons[next]?.focus()
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      title={null}
      width={560}
      className={styles.dialog}
      aria-label={t('quickSearch.title')}
      afterOpenChange={(shown) => {
        if (shown) field.current?.focus()
        else setTyped('')
      }}
    >
      <Input
        ref={field}
        className={styles.field}
        variant="borderless"
        prefix={<SearchOutlined aria-hidden />}
        suffix={<kbd>Esc</kbd>}
        aria-label={t('quickSearch.hint')}
        placeholder={t('quickSearch.hint')}
        maxLength={100}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        onKeyDown={walk}
        onPressEnter={(event) => {
          if (!event.nativeEvent.isComposing) go(first)
        }}
      />
      <div ref={found} className={styles.found}>
        {groups.map(({ label, results }) => (
          <section key={label} className={styles.group} aria-label={label}>
            <small aria-hidden>{label}</small>
            {results.map((result) => (
              <button
                key={result.key}
                type="button"
                data-first={result === first}
                onKeyDown={walk}
                onClick={() => go(result)}
              >
                <span className={styles.icon} aria-hidden>
                  {result.icon}
                </span>
                <b>{result.label}</b>
                {result.note && <span className={styles.note}>{result.note}</span>}
                <ArrowRightOutlined className={styles.go} aria-hidden />
              </button>
            ))}
          </section>
        ))}
      </div>
      {!first && (
        <p className={styles.nothing}>
          {isFetching || search !== typed.trim()
            ? t('admin.loading')
            : t('admin.notFound.title', { word: typed.trim() })}
        </p>
      )}
    </Modal>
  )
}
