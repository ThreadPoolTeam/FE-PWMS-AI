import { expect, it } from 'vitest'
import { letters } from './letters'

it('keeps emoji and separate accents whole', () => {
  expect(letters('😀👨‍👩‍👧🇻🇳')).toEqual(['😀', '👨‍👩‍👧', '🇻🇳'])
  expect(letters('Hà'.normalize('NFD'))).toHaveLength(2)
})
