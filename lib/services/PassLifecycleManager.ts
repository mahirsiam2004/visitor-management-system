import type { ComputedPassStatus, GuestPassStatus } from '@/types'

export interface PassStateInput {
  status: GuestPassStatus
  expiry_time: string
  valid_from: string | null
  allowed_persons: number
  entered_count: number
}

/**
 * PassLifecycleManager
 *
 * State machine managing guest pass validation and authorization hierarchy.
 * Evaluates pass states in strict priority order:
 *   1. Revoked (host cancelled)
 *   2. Used (person limit reached)
 *   3. Expired (flagged or timestamp passed)
 *   4. Valid (authorized for gate entry)
 *
 * Subject to White-Box Testing (CFG / Cyclomatic Complexity Analysis).
 */
export class PassLifecycleManager {
  /**
   * Computes authoritative guest pass state based on hierarchical rules.
   *
   * @param pass Guest pass attributes
   * @param currentTimeMs Optional current timestamp in ms (for testing)
   * @returns ComputedPassStatus ('revoked' | 'used' | 'expired' | 'valid')
   */
  public computePassStatus(
    pass: PassStateInput,
    currentTimeMs?: number
  ): ComputedPassStatus {
    // [Node 1]: Resolve current evaluation timestamp
    const now = currentTimeMs ? new Date(currentTimeMs) : new Date()

    // [Node 2]: Decision 1 - Has the host revoked the pass?
    if (pass.status === 'revoked') {
      // [Node 3]: Return revoked status immediately
      return 'revoked'
    }

    // [Node 4]: Decision 2 - Have all authorized quota admissions been consumed?
    if (pass.allowed_persons > 0 && pass.entered_count >= pass.allowed_persons) {
      // [Node 5]: Return used status immediately
      return 'used'
    }

    // [Node 6]: Decision 3 - Is pass explicitly marked as expired?
    if (pass.status === 'expired') {
      // [Node 7]: Return expired status immediately
      return 'expired'
    }

    // [Node 8]: Decision 4 - Has the pass expiry timestamp passed?
    if (new Date(pass.expiry_time) < now) {
      // [Node 9]: Return expired status due to time elapsed
      return 'expired'
    }

    // [Node 10]: Pass is active and authorized
    return 'valid'
  }
}

export const passLifecycleManager = new PassLifecycleManager()
