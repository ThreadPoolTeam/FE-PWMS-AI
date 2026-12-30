/**
 * What was ticked (`true`) or unticked (`false`) by hand, by id. Keeping only this, and not the whole
 * list, means that saving never undoes what somebody else changed in the meantime.
 */
export type Picks = Record<string, boolean>

export const applyPicks = (saved: string[], picks: Picks = {}): string[] => [
  ...saved.filter((id) => picks[id] !== false),
  ...Object.keys(picks).filter((id) => picks[id] && !saved.includes(id)),
]
