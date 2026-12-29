import type { OrthographicCamera } from 'three'
import type { WarehouseLayout } from '@/shared/warehouse-map/types'
import { TILT } from './geometry'

/** Drawing size and center of the approved design, which the camera reproduces. */
export const DESIGN_WIDTH = 760
const CENTER_X = 372
const CELL = 18.8
const WIDE = { height: 520, centerY: 290 }
const NARROW = { height: 620, centerY: 350 }
/** Width plus depth of the building in that design. Larger ones are drawn smaller. */
const DESIGN_SIZE = 44

type CameraView = { angle: number; zoom: number; narrow: boolean }

/** Looks at the middle of the building. `angle` is in radians. */
export function aimCamera(
  camera: OrthographicCamera,
  { width, depth }: WarehouseLayout,
  { angle, zoom, narrow }: CameraView,
) {
  const cell = CELL * zoom * Math.min(1, DESIGN_SIZE / (width + depth))
  const { height, centerY } = narrow ? NARROW : WIDE
  camera.left = -CENTER_X / cell
  camera.right = (DESIGN_WIDTH - CENTER_X) / cell
  camera.top = centerY / cell
  camera.bottom = (centerY - height) / cell

  const distance = 2 * (width + depth)
  camera.near = 1
  camera.far = 2 * distance
  camera.position
    .set(Math.sin(angle) * Math.cos(TILT), Math.sin(TILT), Math.cos(angle) * Math.cos(TILT))
    .multiplyScalar(distance)
  camera.lookAt(0, 0, 0)
  camera.updateProjectionMatrix()
}
