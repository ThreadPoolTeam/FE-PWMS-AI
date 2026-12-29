export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

/** Eased progress of `value` through the range from `start` to `end`. */
export function smoothRange(value: number, start: number, end: number) {
  const x = clamp01((value - start) / (end - start))
  return x * x * (3 - 2 * x)
}

export const easeOut = (value: number) => 1 - (1 - clamp01(value)) ** 4

export const easeInOut = (value: number) =>
  value < 0.5 ? 4 * value ** 3 : 1 - (2 - 2 * value) ** 3 / 2
