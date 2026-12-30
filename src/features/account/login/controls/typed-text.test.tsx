import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { TypedText } from './typed-text'

it('keeps an emoji and a letter with its accents whole', () => {
  const { container } = render(<TypedText value={'😀' + 'ế'.normalize('NFD')} masked={false} />)
  const drawn = Array.from(container.querySelectorAll('i'), ({ textContent }) => textContent)
  expect(drawn).toEqual(['😀', 'ế'.normalize('NFD')])
})
