import dayjs from 'dayjs'

export const DAY = 'YYYY-MM-DD'
/** The backend looks up at most 366 days at a time. */
const MAX_DAYS = 366

/** Six weeks from the Monday on or before the first of the month, as `YYYY-MM-DD`. */
export function monthGrid(month: string): string[] {
  const first = dayjs(month).startOf('month')
  const start = first.subtract((first.day() + 6) % 7, 'day')
  return Array.from({ length: 42 }, (_, index) => start.add(index, 'day').format(DAY))
}

/** `YYYY-MM-DD` sorts like a date does, so text is enough to compare days. */
export function inOrder(one: string, other: string): { from: string; to: string } {
  return one <= other ? { from: one, to: other } : { from: other, to: one }
}

export const lengthOf = (from: string, to: string) => dayjs(to).diff(dayjs(from), 'day') + 1

export function canChoose(day: string, max: string, start: string | undefined): boolean {
  if (day > max) return false
  if (!start) return true
  const { from, to } = inOrder(day, start)
  return lengthOf(from, to) <= MAX_DAYS
}
