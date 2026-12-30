import { formatDay } from '@/shared/date'
import type { AuditEvent } from '@/features/admin/audit/audit-api'

export type EventGroup = { id: string; events: [AuditEvent, ...AuditEvent[]] }

const sameThing = (one: AuditEvent, other: AuditEvent) =>
  one.action === other.action &&
  one.actorId === other.actorId &&
  one.actorName === other.actorName &&
  one.targetId === other.targetId &&
  one.succeeded === other.succeeded &&
  one.reason === other.reason &&
  formatDay(one.occurredAt) === formatDay(other.occurredAt)

/** The same person doing the same thing several times in a row takes one line, not ten. */
export function groupEvents(events: AuditEvent[]): EventGroup[] {
  const groups: EventGroup[] = []
  for (const event of events) {
    const last = groups.at(-1)
    if (last && sameThing(last.events[0], event)) last.events.push(event)
    else groups.push({ id: event.id, events: [event] })
  }
  return groups
}
