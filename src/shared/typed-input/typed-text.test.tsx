import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { TypedInput } from './typed-input'
import { TypedText } from './typed-text'

it('keeps an emoji and a letter with its accents whole', () => {
  const { container } = render(<TypedText value={'😀' + 'ế'.normalize('NFD')} masked={false} />)
  const drawn = Array.from(container.querySelectorAll('i'), ({ textContent }) => textContent)
  expect(drawn).toEqual(['😀', 'ế'.normalize('NFD')])
})

it('ends with how many characters are not drawn', () => {
  const { container } = render(<TypedText value={'a'.repeat(30) + '😀'} masked most={10} />)
  expect(container.querySelectorAll('i')).toHaveLength(10)
  expect(container.querySelector('b')).toHaveTextContent('+21')
})

it('draws the text of a field without an icon as well', () => {
  const { container } = render(<TypedInput value="Kho" readOnly />)
  expect(container.querySelectorAll('[data-masked="false"] > i')).toHaveLength(3)
  expect(container.querySelector('input')).toHaveValue('Kho')
})
