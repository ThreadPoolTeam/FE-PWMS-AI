import { ExtrudeGeometry, Shape, ShapeGeometry, type BufferGeometry } from 'three'

/** How far the camera looks down. Fixed, because the map only turns sideways. */
export const TILT = Math.asin(0.54)
/** Height units per cell, so that a tier looks as tall as in the approved design. */
export const HEIGHT_SCALE = 0.66 / Math.cos(TILT)
export const TIER_HEIGHT = 0.98
export const PLATE_HEIGHT = 0.25
/** Free space between a block and the edge of its cells, on each side. */
export const INSET = 0.12

/** A rectangle with rounded corners around the origin. */
export function roundedShape(width: number, depth: number, radius: number): Shape {
  const [x, y] = [width / 2 - radius, depth / 2 - radius]
  const shape = new Shape()
  shape.absarc(x, -y, radius, -Math.PI / 2, 0)
  shape.absarc(x, y, radius, 0, Math.PI / 2)
  shape.absarc(-x, y, radius, Math.PI / 2, Math.PI)
  shape.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5)
  shape.closePath()
  return shape
}

/** A block one unit high, standing on the ground. Group 0 is the top, group 1 the sides. */
export function blockGeometry(shape: Shape, curveSegments = 4): BufferGeometry {
  return new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments }).rotateX(
    -Math.PI / 2,
  )
}

/** Floor of a zone, with texture coordinates that span the whole rectangle. */
export function zoneGeometry(width: number, depth: number): BufferGeometry {
  const geometry = new ShapeGeometry(roundedShape(width, depth, 0.45), 6)
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / depth + 0.5)
  }
  return geometry.rotateX(-Math.PI / 2)
}
