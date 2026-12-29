import type { WarehouseLayout } from './types'

/** A name may cover several floor areas, and is written once, in front of the nearest. */
export function zoneNames({ zones }: WarehouseLayout): { name: string; x: number; y: number }[] {
  return [...new Set(zones.map((zone) => zone.name))].map((name) => {
    const areas = zones.filter((zone) => zone.name === name)
    const left = Math.min(...areas.map((zone) => zone.x))
    const right = Math.max(...areas.map((zone) => zone.x + zone.width))
    const front = Math.max(...areas.map((zone) => zone.y + zone.depth))
    return { name, x: (left + right) / 2, y: front + 1 }
  })
}
