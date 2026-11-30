import type { RecurringVisitorSchedule } from '@/types'

export interface AccessEvaluationResult {
  authorized: boolean
  reasonCode: 'AUTHORIZED' | 'NO_SCHEDULE_RESTRICTION' | 'DAY_MISMATCH' | 'EARLY_ARRIVAL' | 'LATE_ARRIVAL'
  message?: string
}

/**
 * RecurringSchedulePolicy
 *
 * Security gate admission engine governing recurring staff and contractor access.
 * Enforces day-of-week permissions and daily arrival/departure time windows.
 *
 * Subject to White-Box Testing (CFG / Cyclomatic Complexity Analysis).
 */
export class RecurringSchedulePolicy {
  /**
   * Evaluates if a recurring staff/contractor visitor is authorized to enter at a given time.
   *
   * @param schedule Approved recurring schedule configuration
   * @param currentDhakaDay Current day in Dhaka timezone ('Sun', 'Mon', etc.)
   * @param currentHhmm Current time in 'HH:MM' 24-hour format
   * @returns AccessEvaluationResult indicating authorization and policy reason
   */
  public evaluateAccess(
    schedule: Partial<RecurringVisitorSchedule>,
    currentDhakaDay?: string,
    currentHhmm?: string
  ): AccessEvaluationResult {
    // [Node 1]: Parameter initialization & default fallback
    const day = currentDhakaDay ?? 'Mon'
    const hhmm = currentHhmm ?? '12:00'

    // [Node 2]: Decision 1 - Does the schedule specify any day restrictions?
    if (!schedule.days || schedule.days.length === 0) {
      // [Node 3]: Unrestricted recurring access - authorized
      return { authorized: true, reasonCode: 'NO_SCHEDULE_RESTRICTION' }
    }

    // [Node 4]: Decision 2 - Is today included in approved schedule days?
    if (!schedule.days.includes(day)) {
      // [Node 5]: Unauthorized - not scheduled on current day
      return {
        authorized: false,
        reasonCode: 'DAY_MISMATCH',
        message: `Not scheduled on ${day}`,
      }
    }

    // [Node 6]: Decision 3 - Is visitor arriving earlier than start time?
    if (schedule.start && hhmm < schedule.start) {
      // [Node 7]: Unauthorized - arrival before start window
      return {
        authorized: false,
        reasonCode: 'EARLY_ARRIVAL',
        message: `Too early — schedule starts ${schedule.start}`,
      }
    }

    // [Node 8]: Decision 4 - Is visitor arriving later than end time?
    if (schedule.end && hhmm > schedule.end) {
      // [Node 9]: Unauthorized - arrival after end window
      return {
        authorized: false,
        reasonCode: 'LATE_ARRIVAL',
        message: `Too late — schedule ended ${schedule.end}`,
      }
    }

    // [Node 10]: Authorized on-schedule access
    return { authorized: true, reasonCode: 'AUTHORIZED' }
  }
}

export const recurringSchedulePolicy = new RecurringSchedulePolicy()
