import { expect, it } from 'vitest'
import type { AuditEvent } from '@/features/admin/audit/audit-api'
import { groupEvents } from './event-groups'

const event = (id: string, changes: Partial<AuditEvent> = {}): AuditEvent => ({
  id,
  occurredAt: '2026-12-30T03:00:00Z',
  actorId: 'u1',
  actorName: 'Lê Thu Hà',
  action: 'LOGIN',
  targetType: 'USER',
  targetId: 'u1',
  succeeded: true,
  ip: null,
  reason: null,
  traceId: id,
  ...changes,
})

const ids = (events: AuditEvent[]) =>
  groupEvents(events).map((group) => group.events.map(({ id }) => id).join('+'))

it('joins the same thing done several times in a row', () => {
  expect(ids([event('a'), event('b'), event('c', { action: 'LOGOUT' }), event('d')])).toEqual([
    'a+b',
    'c',
    'd',
  ])
})

it('keeps failures, other people and other days apart', () => {
  expect(ids([event('a'), event('b', { succeeded: false })])).toEqual(['a', 'b'])
  expect(ids([event('a'), event('b', { actorId: 'u2' })])).toEqual(['a', 'b'])
  // 17:00 UTC is midnight in the warehouse.
  expect(
    ids([
      event('a', { occurredAt: '2026-12-30T17:00:00Z' }),
      event('b', { occurredAt: '2026-12-30T16:59:00Z' }),
    ]),
  ).toEqual(['a', 'b'])
})
