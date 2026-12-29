import type { Color, Shape } from 'three'
import { Line2 } from 'three/addons/lines/Line2.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'

type OutlineOptions = { color: Color; width: number; opacity: number; dashed?: boolean }

/** A line around a rounded rectangle. `width` is in pixels. Plain WebGL lines are always 1 px. */
export function outline(shape: Shape, { color, width, opacity, dashed }: OutlineOptions): Line2 {
  const points = shape.getPoints(4)
  const closed = [...points, ...points.slice(0, 1)]
  const line = new Line2(
    new LineGeometry().setPositions(closed.flatMap((point) => [point.x, 0, -point.y])),
    new LineMaterial({
      color,
      linewidth: width,
      transparent: true,
      opacity,
      dashed: dashed ?? false,
      dashSize: 0.27,
      gapSize: 0.21,
      depthWrite: false,
    }),
  )
  line.computeLineDistances()
  line.renderOrder = 2
  return line
}
