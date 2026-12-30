import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import '@/shared/i18n'
import { PeopleStack } from './people-stack'

const people = [{ id: 'u1', fullName: 'Lê Thu Hà', hasAvatar: false }]

it('shows faces next to the number of people', () => {
  render(<PeopleStack people={people} total={19} />)
  expect(screen.getByTitle('Lê Thu Hà')).toBeInTheDocument()
  expect(screen.getByText('19 người')).toBeInTheDocument()
})

it('shows only the number when the names are withheld', () => {
  render(<PeopleStack people={[]} total={19} />)
  expect(screen.getByText('19 người').parentElement?.children).toHaveLength(1)
})
