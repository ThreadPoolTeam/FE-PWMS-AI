import {
  Group,
  LinearSRGBColorSpace,
  OrthographicCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { Floor } from './floor'
import { HEIGHT_SCALE } from './geometry'
import { LotBlock } from './lot-block'
import { aimCamera, DESIGN_WIDTH } from './map-camera'
import { approach } from './motion'
import { disposeObject } from './paint'
import { SoftShadow } from './soft-shadow'
import type { MapLot, WarehouseLayout } from '@/shared/warehouse-map/types'

const START_ANGLE = 36

export type SceneFrame = {
  /** Top of the selected lot on the canvas, or nothing when it is not shown. */
  anchor?: { x: number; y: number }
  angle: number
  zoom: number
}

type SceneOptions = {
  /** For people who prefer reduced motion. */
  instant: boolean
  onFrame: (frame: SceneFrame) => void
}

/** Draws the warehouse with Three.js. Draws only while something changes, to save battery. */
export class WarehouseScene {
  private readonly canvas: HTMLCanvasElement
  private readonly options: SceneOptions
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  private readonly root = new Group()
  private readonly camera = new OrthographicCamera()
  private readonly resizing: ResizeObserver
  private readonly now = { angle: START_ANGLE, zoom: 1 }
  private readonly goal = { angle: START_ANGLE, zoom: 1 }
  private layout?: WarehouseLayout
  private floor?: Floor
  private shadow?: SoftShadow
  private blocks: LotBlock[] = []
  private selectedId?: string
  private hoveredId?: string
  private frame = 0
  private lastTime = 0

  /** Throws when the browser has no WebGL. */
  constructor(canvas: HTMLCanvasElement, options: SceneOptions) {
    this.canvas = canvas
    this.options = options
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = LinearSRGBColorSpace // Colors are already final.
    this.root.scale.y = HEIGHT_SCALE
    this.scene.add(this.root)
    this.resizing = new ResizeObserver(() => this.resize())
    this.resizing.observe(canvas)
  }

  get angle(): number {
    return this.goal.angle
  }

  setLayout(layout: WarehouseLayout) {
    this.layout = layout
    this.disposeFloor()
    this.floor = new Floor(layout)
    this.shadow = new SoftShadow(layout.width, layout.depth, 0.24, 0.2)
    this.shadow.mesh.position.y = 0.025
    this.root.add(this.floor.group, this.shadow.mesh)
    this.resize()
  }

  /** Call `setLayout` first, because lots are placed relative to the building. */
  setLots(lots: MapLot[]) {
    const { layout } = this
    if (!layout) return
    const old = new Map(this.blocks.map((block) => [block.lot.id, block]))
    const first = old.size === 0

    const shown = lots.map((lot) => {
      const before = old.get(lot.id)
      if (before && JSON.stringify(before.lot) === JSON.stringify(lot)) {
        old.delete(lot.id)
        before.leaving = false
        return before
      }
      const block = new LotBlock(lot, layout)
      block.rise = before?.rise ?? (first ? 1 : 0)
      block.lift = before?.lift ?? 0
      this.root.add(block.group)
      return block
    })
    const shownIds = new Set(lots.map((lot) => lot.id))
    for (const block of old.values()) {
      block.leaving = true
      if (shownIds.has(block.lot.id)) block.dispose()
      else shown.push(block)
    }
    this.blocks = shown
    this.repaint()
  }

  select(id: string | undefined) {
    this.selectedId = id
    this.repaint()
  }

  hover(id: string | undefined) {
    if (id === this.hoveredId) return
    this.hoveredId = id
    this.repaint()
  }

  /** In degrees. */
  turnTo(angle: number) {
    this.goal.angle = angle
    this.requestFrame()
  }

  zoomBy(step: number) {
    this.goal.zoom = Math.max(0.75, Math.min(1.6, this.goal.zoom + step))
    this.requestFrame()
  }

  lotAt(clientX: number, clientY: number): string | undefined {
    const box = this.canvas.getBoundingClientRect()
    const point = new Vector2(
      ((clientX - box.left) / box.width) * 2 - 1,
      1 - ((clientY - box.top) / box.height) * 2,
    )
    const ray = new Raycaster()
    ray.setFromCamera(point, this.camera)
    const blocks = this.blocks.filter((block) => !block.leaving && block.visible)
    const hit = ray.intersectObjects(
      blocks.map((block) => block.body),
      false,
    )[0]
    return blocks.find((block) => block.body === hit?.object)?.lot.id
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.resizing.disconnect()
    for (const block of this.blocks) block.dispose()
    this.disposeFloor()
    this.renderer.dispose()
  }

  private disposeFloor() {
    if (this.floor) disposeObject(this.floor.group)
    if (this.shadow) disposeObject(this.shadow.mesh)
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas
    if (!width || !height) return
    this.renderer.setSize(width, height, false)
    this.repaint()
  }

  private get narrow(): boolean {
    return this.canvas.clientWidth < 560
  }

  private repaint() {
    const { selectedId, narrow } = this
    const lineScale = Math.max(0.6, this.canvas.clientWidth / DESIGN_WIDTH)
    for (const block of this.blocks) {
      const selected = block.lot.id === selectedId
      block.paint({
        selected,
        faded: selectedId !== undefined && !selected,
        hovered: block.lot.id === this.hoveredId,
        narrow,
        lineScale,
      })
    }
    this.requestFrame()
  }

  private requestFrame() {
    if (this.frame) return
    this.lastTime = performance.now()
    this.frame = requestAnimationFrame((time) => this.draw(time))
  }

  private draw(time: number) {
    const elapsed = Math.max(1, Math.min(50, time - this.lastTime))
    this.lastTime = time
    let moving = false
    const step = (now: number, target: number, share: number) => {
      const next = this.options.instant ? target : approach(now, target, share, elapsed)
      moving ||= next !== target
      return next
    }

    this.now.angle = step(this.now.angle, this.goal.angle, 0.16)
    this.now.zoom = step(this.now.zoom, this.goal.zoom, 0.16)
    for (const block of this.blocks) {
      block.rise = step(block.rise, block.leaving ? 0 : 1, 0.2)
      block.lift = step(block.lift, block.lot.id === this.selectedId ? 0.75 : 0, 0.2)
      if (block.leaving && !block.visible) block.dispose()
    }
    this.blocks = this.blocks.filter((block) => !block.leaving || block.visible)

    const { angle, zoom } = this.now
    const radians = (angle * Math.PI) / 180
    const textTurn = Math.round(angle / 90) * (Math.PI / 2)
    if (this.layout)
      aimCamera(this.camera, this.layout, { angle: radians, zoom, narrow: this.narrow })
    this.floor?.turn(radians, textTurn)
    for (const block of this.blocks) block.place(textTurn)
    this.shadow?.draw(this.blocks.flatMap((block) => block.shadow ?? []))
    this.renderer.render(this.scene, this.camera)
    this.options.onFrame({ anchor: this.anchor(), ...this.now })
    this.frame = moving ? requestAnimationFrame((next) => this.draw(next)) : 0
  }

  private anchor(): SceneFrame['anchor'] {
    const block = this.blocks.find(({ lot }) => lot.id === this.selectedId)
    if (!block?.visible) return undefined
    const { x, z } = block.group.position
    const point = new Vector3(x, block.topHeight * HEIGHT_SCALE, z).project(this.camera)
    return {
      x: ((point.x + 1) / 2) * this.canvas.clientWidth,
      y: ((1 - point.y) / 2) * this.canvas.clientHeight,
    }
  }
}
