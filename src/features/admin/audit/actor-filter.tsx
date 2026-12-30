import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SelectFilter } from '@/features/admin/list/filter-bar'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { usersQuery } from '@/features/admin/users/users-api'

/** Searches on the backend, because there can be more people than one page holds. */
export function ActorFilter(props: { value: string; onChange: (value: string) => void }) {
  const { value, onChange } = props
  const { t } = useTranslation()
  const [typed, setTyped] = useState('')
  const search = useDeferredValue(typed.trim())
  const { data } = useQuery({
    ...usersQuery({ search, page: 1, pageSize: 50 }),
    placeholderData: keepPreviousData,
  })
  const name = usePersonName(value)

  const options = data?.items.map(({ id, fullName }) => ({ value: id, label: fullName })) ?? []
  if (value && !options.some((option) => option.value === value)) {
    options.unshift({ value, label: name ?? t('admin.missing') })
  }

  return (
    <SelectFilter
      label={t('admin.audit.actor')}
      value={value}
      showSearch={{ filterOption: false, onSearch: setTyped }}
      options={options}
      onChange={onChange}
    />
  )
}
