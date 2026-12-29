/** Moves a value towards its target. `share` is the part covered in one 60 Hz frame. */
export function approach(now: number, target: number, share: number, elapsedMs: number): number {
  const rest = target - now
  if (Math.abs(rest) < 0.002) return target
  return now + rest * (1 - (1 - share) ** (elapsedMs / (1000 / 60)))
}
