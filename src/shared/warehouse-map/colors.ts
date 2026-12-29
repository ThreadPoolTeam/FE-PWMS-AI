import type { CSSProperties } from 'react'
import type { MapLot } from './types'

export function lotColorVariable({ kind, state }: Pick<MapLot, 'kind' | 'state'>): string {
  return state === 'locked' ? '--pw-red' : `--pw-lot-${kind}`
}

/** Passes a palette color to the stylesheet as `--color`. */
export function colorStyle(variable: string): CSSProperties {
  return { '--color': `var(${variable})` } as CSSProperties
}
