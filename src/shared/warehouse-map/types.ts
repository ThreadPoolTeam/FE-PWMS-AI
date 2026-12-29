/** One floor cell is 2 x 2 m. All positions and sizes below are in cells. */
type Rect = { x: number; y: number; width: number; depth: number }

export type LotKind = 'steel' | 'wood' | 'agri' | 'machine' | 'supplies'

export type MapLot = Rect & {
  id: string
  /** Business code painted on the block, such as 084. */
  code: string
  goods: string
  kind: LotKind
  tiers: number
  state: 'stored' | 'reserved' | 'locked'
}

export type WarehouseLayout = {
  width: number
  depth: number
  zones: (Rect & { name: string })[]
  /** Doors on the right side of the building. `y` is the middle of the door. */
  doors: { name: string; y: number }[]
}

export type MapProps = {
  layout: WarehouseLayout
  /**
   * Lots on the floor on the shown day. Changing them makes blocks rise or sink,
   * so pass the same array while nothing changed.
   */
  lots: MapLot[]
  selectedId?: string
  onSelect: (id: string) => void
}
