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
