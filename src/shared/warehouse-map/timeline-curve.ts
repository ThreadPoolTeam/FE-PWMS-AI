/** Drawing height of the curve. Each day is 10 units wide. */
export const CURVE_HEIGHT = 40
export const DAY_WIDTH = 10

type Point = { x: number; y: number }

/** Scales the percentages so that even small changes are visible. */
export function curvePoints(percents: number[]): Point[] {
  const low = Math.min(...percents) - 6
  const high = Math.max(...percents) + 3
  return percents.map((percent, index) => ({
    x: index * DAY_WIDTH,
    y: 38 - ((percent - low) / (high - low)) * 34,
  }))
}

export function curvePath(points: Point[]): string {
  return points
    .map(({ x, y }, index) => {
      const before = points[index - 1]
      if (!before) return `M${x} ${y.toFixed(1)}`
      const middle = (before.x + x) / 2
      return `C${middle} ${before.y.toFixed(1)} ${middle} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`
    })
    .join('')
}

/** Height of the curve between two days, so the handle can slide along it. */
export function curveHeight(points: Point[], position: number): number {
  const index = Math.max(0, Math.min(points.length - 2, Math.floor(position)))
  const [from, to] = [points[index], points[index + 1]]
  if (!from || !to) return from?.y ?? CURVE_HEIGHT / 2
  const along = Math.max(0, Math.min(1, position - index))
  // Solves the horizontal part of the curve, x(s) = along, by halving.
  let [low, high] = [0, 1]
  for (let i = 0; i < 12; i++) {
    const s = (low + high) / 2
    if (1.5 * s * (1 - s) + s ** 3 < along) low = s
    else high = s
  }
  const s = (low + high) / 2
  return from.y + (to.y - from.y) * (3 * s ** 2 - 2 * s ** 3)
}
