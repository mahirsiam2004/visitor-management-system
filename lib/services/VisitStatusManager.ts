import type { EntryLogStatus } from '@/types'
import { formatDurationMinutes, DEFAULT_OVERSTAY_GRACE_MINUTES } from '../visit-status'

export interface EntryLogInput {
  exit_time: string | null
  expected_exit_at: string | null
  status: EntryLogStatus
}

export interface VisitStatusResult {
  isInside: boolean
  isOverstay: boolean
  overstayMinutes: number
  overstayLabel: string
  showCheckOut: boolean
}

/**
 * VisitStatusManager
 *
 * Core service managing the lifecycle, active state, and overstay
 * calculations for visitor entry and exit events.
 *
 * Subject to White-Box Testing (CFG / Cyclomatic Complexity Analysis).
 */
export class VisitStatusManager {
  /**
   * Computes the real-time visit status and overstay metrics for an entry record.
   *
   * @param log Entry log record containing exit_time and expected_exit_at
   * @param graceMin Grace period in minutes allowed before flagging overstay
   * @param currentTimeMs Optional mocked current timestamp in ms (for testing)
   * @returns VisitStatusResult containing inside/overstay flags and duration labels
   */
  public computeVisitStatus(
    log: EntryLogInput,
    graceMin: number = DEFAULT_OVERSTAY_GRACE_MINUTES,
    currentTimeMs?: number
  ): VisitStatusResult {
    // [Node 1]: Initialize state variables
    const isInside = !log.exit_time
    let isOverstay = false
    let overstayMinutes = 0
    let overstayLabel = ''

    // [Node 2]: Decision 1 - Is the visitor currently inside AND is an expected exit time specified?
    if (isInside && log.expected_exit_at) {
      // [Node 3]: Compute elapsed time differences against grace threshold
      const now = currentTimeMs ?? Date.now()
      const expectedMs = new Date(log.expected_exit_at).getTime()
      const graceMs = graceMin * 60_000
      const overMs = now - expectedMs - graceMs

      // [Node 4]: Decision 2 - Has elapsed time exceeded expected exit time + grace period?
      if (overMs > 0) {
        // [Node 5]: Mark overstay flag and compute total elapsed minutes past expected exit
        isOverstay = true
        overstayMinutes = Math.floor((now - expectedMs) / 60_000)

        // [Node 6]: Decision 3 - Threshold check: ensure overstayMinutes is at least 1
        if (overstayMinutes < 1) {
          // [Node 7]: Normalize minute count to prevent displaying "0 min over"
          overstayMinutes = 1
        }

        // [Node 8]: Construct formatted display label
        overstayLabel = `Over by ${formatDurationMinutes(overstayMinutes)}`
      }
    }

    // [Node 9]: Return computed visit status result
    return {
      isInside,
      isOverstay,
      overstayMinutes,
      overstayLabel,
      showCheckOut: isInside,
    }
  }
}

export const visitStatusManager = new VisitStatusManager()
