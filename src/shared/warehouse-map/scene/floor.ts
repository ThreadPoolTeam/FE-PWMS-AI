import { Group, Mesh, MeshBasicMaterial, ShapeGeometry, type CanvasTexture } from 'three'
import { blockGeometry, roundedShape, zoneGeometry } from './geometry'
import { flatText, readColor, sideMaterial, zoneTexture, type FlatText } from './paint'
import { SoftShadow } from './soft-shadow'
import type { WarehouseLayout } from '@/shared/warehouse-map/types'
import { zoneNames } from '@/shared/warehouse-map/zone-names'

/** Room around the storage area for zone and door names. */
const MARGIN = 2.1

/** The building: a floating slab, zones, doors and their names. */
export class Floor {
  readonly group = new Group()
  private readonly layout: WarehouseLayout
  private readonly doorNames: FlatText[] = []
  private readonly names: { full: FlatText; short: FlatText }[] = []

  constructor(layout: WarehouseLayout) {
    this.layout = layout
    const { width, depth } = layout
    const [outerWidth, outerDepth] = [width + 2 * MARGIN, depth + 2 * MARGIN]

    const shadow = new SoftShadow(outerWidth, outerDepth, 0.7, 0.13)
    shadow.draw([{ x: 0, y: 0, width: outerWidth, depth: outerDepth, radius: 1 }])
    shadow.mesh.position.y = -2.2

    const white = readColor('--pw-card')
    const slab = new Mesh(blockGeometry(roundedShape(outerWidth, outerDepth, 0.9), 8), [
      new MeshBasicMaterial({ color: white }),
      sideMaterial(white, readColor('--pw-map-floor-shade')),
    ])
    slab.scale.y = 0.55
    slab.position.y = -0.55
    this.group.add(shadow.mesh, slab)

    this.addZones()
    this.addDoors()
  }

  /** Keeps names upright, and on the side of the building that faces the viewer. */
  turn(angle: number, textTurn: number) {
    const letterOnly = Math.abs(Math.sin(angle)) > 0.72
    const y = Math.cos(angle) >= 0 ? this.layout.depth + 0.8 : -0.8
    for (const { full, short } of this.names) {
      full.visible = !letterOnly
      short.visible = letterOnly
      for (const text of [full, short]) {
        text.position.z = y - this.layout.depth / 2
        text.rotation.y = textTurn
      }
    }
    for (const text of this.doorNames) text.rotation.y = textTurn
  }

  private place(mesh: Mesh, x: number, height: number, y: number) {
    mesh.position.set(x - this.layout.width / 2, height, y - this.layout.depth / 2)
    this.group.add(mesh)
  }

  private addZones() {
    const textures = new Map<string, CanvasTexture>()
    for (const { x, y, width, depth } of this.layout.zones) {
      const size = `${width}x${depth}`
      const map = textures.get(size) ?? zoneTexture(width, depth)
      textures.set(size, map)
      const zone = new Mesh(zoneGeometry(width, depth), new MeshBasicMaterial({ map }))
      this.place(zone, x + width / 2, 0.01, y + depth / 2)
    }
    for (const { name, x } of zoneNames(this.layout)) {
      const color = readColor('--pw-map-text')
      const full = flatText(name, 1.15, color)
      const short = flatText(name.split(' ').at(-1) ?? name, 1.15, color)
      this.names.push({ full, short })
      for (const text of [full, short]) this.place(text, x, 0.03, 0)
    }
  }

  private addDoors() {
    const { width, doors } = this.layout
    for (const { name, y } of doors) {
      const door = new Mesh(
        new ShapeGeometry(roundedShape(0.7, 2, 0.3), 5).rotateX(-Math.PI / 2),
        new MeshBasicMaterial({ color: readColor('--pw-map-door') }),
      )
      this.place(door, width, 0.02, y)
      const text = flatText(name, 0.95, readColor('--pw-map-text'))
      this.doorNames.push(text)
      this.place(text, width + 1.2, 0.03, y)
    }
  }
}
