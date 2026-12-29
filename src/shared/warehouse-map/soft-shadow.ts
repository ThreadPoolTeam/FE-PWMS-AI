import { Mesh, MeshBasicMaterial, PlaneGeometry, type CanvasTexture } from 'three'
import { canvasTexture, readColor } from './paint'

const CELL_PX = 20
/** Room for the blur around the building. */
const PAD = 5

type Box = { x: number; y: number; width: number; depth: number; radius: number }

/** Blurred shadow of many boxes at once, so shadows that meet do not get darker. */
export class SoftShadow {
  readonly mesh: Mesh<PlaneGeometry, MeshBasicMaterial>
  private readonly context: CanvasRenderingContext2D
  private readonly texture: CanvasTexture
  private readonly blur: number
  private readonly color = readColor('--pw-map-shade').getStyle()

  /** `blur` is in cells. */
  constructor(width: number, depth: number, blur: number, opacity: number) {
    const [w, d] = [width + 2 * PAD, depth + 2 * PAD]
    let context: CanvasRenderingContext2D | undefined
    this.texture = canvasTexture(w * CELL_PX, d * CELL_PX, (created) => {
      context = created
    })
    if (!context) throw new Error('Canvas 2D is not available')
    this.context = context
    this.blur = blur
    this.mesh = new Mesh(
      new PlaneGeometry(w, d).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({
        map: this.texture,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    )
  }

  draw(boxes: Box[]) {
    const { context } = this
    const { width, height } = context.canvas
    context.clearRect(0, 0, width, height)
    context.shadowColor = this.color
    context.shadowBlur = 2 * this.blur * CELL_PX
    // Safari cannot blur a shape directly, but it can blur the shadow of a shape
    // that is itself outside the picture.
    context.shadowOffsetX = width
    context.beginPath()
    for (const box of boxes) {
      context.roundRect(
        (box.x + PAD) * CELL_PX - width,
        (box.y + PAD) * CELL_PX,
        box.width * CELL_PX,
        box.depth * CELL_PX,
        box.radius * CELL_PX,
      )
    }
    context.fill()
    this.texture.needsUpdate = true
  }
}
