import type { TFunction } from 'i18next'
import type { MapLot } from './types'

export function lotLabel(t: TFunction, { code, goods, state }: MapLot): string {
  return t('map.lot', { code, goods, state: t(`map.state.${state}`) })
}
