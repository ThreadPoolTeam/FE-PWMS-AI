import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale('vi')

const WAREHOUSE_TIMEZONE = 'Asia/Ho_Chi_Minh'

/** The API returns UTC. Always display in warehouse time, whatever the device timezone is. */
export function formatDateTime(isoDateTime: string): string {
  return dayjs(isoDateTime).tz(WAREHOUSE_TIMEZONE).format('DD/MM/YYYY HH:mm')
}

export function formatDate(isoDateTime: string): string {
  return dayjs(isoDateTime).tz(WAREHOUSE_TIMEZONE).format('DD/MM/YYYY')
}

export function formatTime(isoDateTime: string): string {
  return dayjs(isoDateTime).tz(WAREHOUSE_TIMEZONE).format('HH:mm')
}

/** Weekday with the full date, such as "Thứ Tư, 30/12/2026". */
export function formatLongDay(isoDateTime: string): string {
  const text = dayjs(isoDateTime).tz(WAREHOUSE_TIMEZONE).locale('vi').format('dddd, DD/MM/YYYY')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Day and month only, for places where the year is obvious. */
export function formatDay(isoDateTime: string): string {
  return dayjs(isoDateTime).tz(WAREHOUSE_TIMEZONE).format('DD/MM')
}

export function isToday(isoDateTime: string): boolean {
  const now = dayjs().tz(WAREHOUSE_TIMEZONE)
  return dayjs(isoDateTime).tz(WAREHOUSE_TIMEZONE).isSame(now, 'day')
}

/** Whole calendar days in warehouse time. Negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  const day = (value: string) => dayjs(value).tz(WAREHOUSE_TIMEZONE).format('YYYY-MM-DD')
  return dayjs.utc(day(to)).diff(dayjs.utc(day(from)), 'day')
}

/** The calendar day in the warehouse, as `YYYY-MM-DD`. */
export function warehouseDay(offsetDays = 0): string {
  return dayjs().tz(WAREHOUSE_TIMEZONE).add(offsetDays, 'day').format('YYYY-MM-DD')
}

/** First and last instant of a `YYYY-MM-DD` day in the warehouse, for API filters. */
export function startOfDay(day: string): string {
  return dayjs.tz(day, WAREHOUSE_TIMEZONE).startOf('day').toISOString()
}

export function endOfDay(day: string): string {
  return dayjs.tz(day, WAREHOUSE_TIMEZONE).endOf('day').toISOString()
}
