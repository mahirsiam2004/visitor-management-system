import type { RecurringVisitorSchedule } from '@/types'
import { recurringSchedulePolicy } from '@/lib/services/RecurringSchedulePolicy'

/** Pure utility — check if a recurring visitor is within their approved schedule */
export function isOnSchedule(schedule: RecurringVisitorSchedule): {
  onSchedule: boolean
  reason?: string
} {
  const now   = new Date()
  const dhaka = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }))
  const dayMap: Record<number, string> = {
    0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat',
  }
  const today = dayMap[dhaka.getDay()]
  const hhmm  = `${String(dhaka.getHours()).padStart(2, '0')}:${String(dhaka.getMinutes()).padStart(2, '0')}`

  const evalResult = recurringSchedulePolicy.evaluateAccess(schedule, today, hhmm)
  return {
    onSchedule: evalResult.authorized,
    reason: evalResult.message,
  }
}
