import { Color, Group, Mesh, MeshBasicMaterial, type ShaderMaterial } from 'three'
import type { Line2 } from 'three/addons/lines/Line2.js'
import { lotColorVariable } from '@/shared/warehouse-map/colors'
import type { MapLot, WarehouseLayout } from '@/shared/warehouse-map/types'
import { blockGeometry, INSET, PLATE_HEIGHT, roundedShape, TIER_HEIGHT } from './geometry'
import { outline } from './outline'
import { disposeObject, flatText, readColor, sideMaterial, type FlatText } from './paint'

export type BlockLook = {
  selected: boolean
  /** Another lot is selected, so this one steps back. */
  faded: boolean
  hovered: boolean
  narrow: boolean
  lineScale: number
}

/** One lot. A reserved place is a flat glass plate with a dashed edge. */
export class LotBlock {
  readonly lot: MapLot
  readonly group = new Group()
  readonly body: Mesh
  /** From 0, sunk into the floor, to 1. */
  rise = 1
  lift = 0
  leaving = false
  private readonly glass: boolean
  private readonly height: number
  private readonly top: MeshBasicMaterial
  private readonly side: ShaderMaterial
  private readonly edge: Line2
  private readonly tierLines: Line2[] = []
  private readonly label: FlatText
  private readonly white = readColor('--pw-card')
  private readonly ink = readColor('--pw-ink')
  private readonly pale = readColor('--pw-map-faded')
  private readonly labelInk = readColor('--pw-map-lot-text')

  constructor(lot: MapLot, layout: WarehouseLayout) {
    this.lot = lot
    this.glass = lot.state === 'reserved'
    this.height = this.glass ? PLATE_HEIGHT : lot.tiers * TIER_HEIGHT

    const shape = roundedShape(lot.width - 2 * INSET, lot.depth - 2 * INSET, 0.34)
    const look = { transparent: this.glass, depthWrite: !this.glass }
    this.top = new MeshBasicMaterial({
      ...look,
      opacity: this.glass ? 0.26 : 1,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
    this.side = sideMaterial(new Color(), readColor('--pw-map-shade'), this.glass ? 0.16 : 1)
    Object.assign(this.side, look)
    this.body = new Mesh(blockGeometry(shape), [this.top, this.side])

    this.edge = outline(shape, { color: this.white, width: 1, opacity: 0.65, dashed: this.glass })
    this.edge.position.y = 1
    for (let tier = 1; !this.glass && tier < lot.tiers; tier++) {
      const line = outline(shape, { color: this.white, width: 1.1, opacity: 0.5 })
      line.position.y = tier / lot.tiers
      this.tierLines.push(line)
    }
    this.label = flatText(lot.code, 1.02, new Color())
    this.label.position.y = 1

    this.group.add(this.body, this.edge, ...this.tierLines, this.label)
    this.group.position.set(
      lot.x + lot.width / 2 - layout.width / 2,
      0,
      lot.y + lot.depth / 2 - layout.depth / 2,
    )
  }

  /** Height of the top above the floor. */
  get topHeight(): number {
    return this.lift + this.height * this.rise
  }

  get visible(): boolean {
    return this.rise > 0.02
  }

  /** Part of the floor in shadow. Glass has none. */
  get shadow() {
    if (this.glass || !this.visible) return undefined
    const { x, y, width, depth } = this.lot
    const shift = 0.1 + 0.25 * this.rise
    return { x: x + shift, y: y + shift, width, depth, radius: 0.4 }
  }

  place(textTurn: number) {
    this.group.visible = this.visible
    this.group.position.y = this.lift
    this.group.scale.y = Math.max(0.001, this.height * this.rise)
    this.label.rotation.y = textTurn
  }

  paint({ selected, faded, hovered, narrow, lineScale }: BlockLook) {
    const color = readColor(lotColorVariable(this.lot))
    if (faded) color.lerp(this.pale, 0.22)

    this.top.color.copy(color)
    if (!this.glass) this.top.color.lerp(this.white, 0.24)
    this.side.uniforms.color?.value.copy(color)
    this.label.material.color.copy(color).lerp(this.labelInk, this.glass ? 0.5 : 0.68)
    // The tag above the block already shows the code. On phones small blocks have no room.
    this.label.visible = !selected && !(narrow && this.lot.width * this.lot.depth < 8)

    const edge = this.edge.material
    edge.color.copy(hovered ? this.ink : this.glass ? color : this.white)
    edge.opacity = hovered || this.glass ? 1 : 0.65
    edge.linewidth = (hovered ? 1.6 : this.glass ? 1.4 : selected ? 2 : 1) * lineScale
    for (const line of this.tierLines) line.material.linewidth = 1.1 * lineScale
  }

  dispose() {
    disposeObject(this.group)
  }
}
