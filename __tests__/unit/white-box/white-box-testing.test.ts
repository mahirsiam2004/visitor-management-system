import { describe, it, expect } from 'vitest'
import { VisitStatusManager } from '@/lib/services/VisitStatusManager'
import { PassLifecycleManager } from '@/lib/services/PassLifecycleManager'
import { RecurringSchedulePolicy } from '@/lib/services/RecurringSchedulePolicy'

describe('White-Box Testing: Basis Path Execution (CFG & Cyclomatic Complexity)', () => {
  // =========================================================================
  // CLASS 1: VisitStatusManager
  // Cyclomatic Complexity V(G) = 4
  // Independent Basis Paths = 4
  // =========================================================================
  describe('Class 1: VisitStatusManager.computeVisitStatus (V(G) = 4)', () => {
    const manager = new VisitStatusManager()
    const baseTime = new Date('2026-11-30T12:00:00.000Z').getTime() // 12:00 UTC

    it('[Path 1]: 1 -> 2(False) -> 9 | Visitor already checked out (exit_time present)', () => {
      const result = manager.computeVisitStatus(
        {
          exit_time: '2026-11-30T11:45:00.000Z',
          expected_exit_at: '2026-11-30T12:00:00.000Z',
          status: 'completed',
        },
        15,
        baseTime
      )

      expect(result.isInside).toBe(false)
      expect(result.isOverstay).toBe(false)
      expect(result.overstayMinutes).toBe(0)
      expect(result.overstayLabel).toBe('')
      expect(result.showCheckOut).toBe(false)
    })

    it('[Path 1 - Alt]: 1 -> 2(False) -> 9 | Inside but expected_exit_at is null', () => {
      const result = manager.computeVisitStatus(
        {
          exit_time: null,
          expected_exit_at: null,
          status: 'inside',
        },
        15,
        baseTime
      )

      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(false)
      expect(result.overstayMinutes).toBe(0)
      expect(result.showCheckOut).toBe(true)
    })

    it('[Path 2]: 1 -> 2(True) -> 3 -> 4(False) -> 9 | Inside, within expected time and grace period', () => {
      // Expected exit: 11:55:00. Grace: 15 min -> Threshold is 12:10:00.
      // Current time is 12:00:00 (5 min over expected, but 10 min remaining in grace).
      const result = manager.computeVisitStatus(
        {
          exit_time: null,
          expected_exit_at: '2026-11-30T11:55:00.000Z',
          status: 'inside',
        },
        15,
        baseTime
      )

      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(false)
      expect(result.overstayMinutes).toBe(0)
      expect(result.overstayLabel).toBe('')
      expect(result.showCheckOut).toBe(true)
    })

    it('[Path 3]: 1 -> 2(True) -> 3 -> 4(True) -> 5 -> 6(False) -> 8 -> 9 | Inside, overstay >= 1 min', () => {
      // Expected exit was 11:00:00. Grace is 15 min (threshold was 11:15:00).
      // Current time is 12:00:00 -> 60 minutes over expected exit time.
      const result = manager.computeVisitStatus(
        {
          exit_time: null,
          expected_exit_at: '2026-11-30T11:00:00.000Z',
          status: 'overstay',
        },
        15,
        baseTime
      )

      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(true)
      expect(result.overstayMinutes).toBe(60)
      expect(result.overstayLabel).toBe('Over by 1h')
      expect(result.showCheckOut).toBe(true)
    })

    it('[Path 4]: 1 -> 2(True) -> 3 -> 4(True) -> 5 -> 6(True) -> 7 -> 8 -> 9 | Overstay with minute count < 1 (normalized to 1)', () => {
      // Strict 0-minute grace policy: expected exit 30 seconds ago (11:59:30 UTC).
      // overMs = 30,000 - 0 = 30,000 > 0 (Node 4: True).
      // Math.floor(30,000 / 60,000) = 0.
      // Node 6 (0 < 1: True) triggers -> Node 7 sets overstayMinutes = 1.
      const result = manager.computeVisitStatus(
        {
          exit_time: null,
          expected_exit_at: '2026-11-30T11:59:30.000Z',
          status: 'overstay',
        },
        0, // 0 grace minutes
        baseTime
      )

      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(true)
      expect(result.overstayMinutes).toBe(1)
      expect(result.overstayLabel).toBe('Over by 1m')
      expect(result.showCheckOut).toBe(true)
    })
  })

  // =========================================================================
  // CLASS 2: PassLifecycleManager
  // Cyclomatic Complexity V(G) = 5
  // Independent Basis Paths = 5
  // =========================================================================
  describe('Class 2: PassLifecycleManager.computePassStatus (V(G) = 5)', () => {
    const manager = new PassLifecycleManager()
    const nowTime = new Date('2026-11-30T12:00:00.000Z').getTime()

    it('[Path 1]: 1 -> 2(True) -> 3 -> X | Revoked by host', () => {
      const status = manager.computePassStatus(
        {
          status: 'revoked',
          expiry_time: '2099-01-01T00:00:00Z',
          valid_from: '2026-01-01T00:00:00Z',
          allowed_persons: 2,
          entered_count: 0,
        },
        nowTime
      )
      expect(status).toBe('revoked')
    })

    it('[Path 2]: 1 -> 2(False) -> 4(True) -> 5 -> X | Quota exhausted (used)', () => {
      const status = manager.computePassStatus(
        {
          status: 'valid',
          expiry_time: '2099-01-01T00:00:00Z',
          valid_from: '2026-01-01T00:00:00Z',
          allowed_persons: 3,
          entered_count: 3,
        },
        nowTime
      )
      expect(status).toBe('used')
    })

    it('[Path 3]: 1 -> 2(False) -> 4(False) -> 6(True) -> 7 -> X | Flagged as expired', () => {
      const status = manager.computePassStatus(
        {
          status: 'expired',
          expiry_time: '2099-01-01T00:00:00Z',
          valid_from: '2026-01-01T00:00:00Z',
          allowed_persons: 2,
          entered_count: 0,
        },
        nowTime
      )
      expect(status).toBe('expired')
    })

    it('[Path 4]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(True) -> 9 -> X | Expiry timestamp elapsed', () => {
      const status = manager.computePassStatus(
        {
          status: 'valid',
          expiry_time: '2026-11-30T11:00:00.000Z', // 1 hour ago
          valid_from: '2026-11-30T08:00:00.000Z',
          allowed_persons: 2,
          entered_count: 0,
        },
        nowTime
      )
      expect(status).toBe('expired')
    })

    it('[Path 5]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(False) -> 10 -> X | Valid and authorized pass', () => {
      const status = manager.computePassStatus(
        {
          status: 'valid',
          expiry_time: '2026-11-30T18:00:00.000Z', // 6 hours in future
          valid_from: '2026-11-30T08:00:00.000Z',
          allowed_persons: 2,
          entered_count: 1,
        },
        nowTime
      )
      expect(status).toBe('valid')
    })
  })

  // =========================================================================
  // CLASS 3: RecurringSchedulePolicy
  // Cyclomatic Complexity V(G) = 5
  // Independent Basis Paths = 5
  // =========================================================================
  describe('Class 3: RecurringSchedulePolicy.evaluateAccess (V(G) = 5)', () => {
    const policy = new RecurringSchedulePolicy()

    it('[Path 1]: 1 -> 2(True) -> 3 -> X | No schedule day restrictions', () => {
      const result = policy.evaluateAccess({ days: [] }, 'Mon', '10:00')
      expect(result.authorized).toBe(true)
      expect(result.reasonCode).toBe('NO_SCHEDULE_RESTRICTION')

      // Also verify fallback defaults when day/hhmm are omitted
      const resultDefault = policy.evaluateAccess({ days: [] })
      expect(resultDefault.authorized).toBe(true)
    })

    it('[Path 2]: 1 -> 2(False) -> 4(True) -> 5 -> X | Day mismatch (unauthorized day)', () => {
      const result = policy.evaluateAccess(
        { days: ['Sun', 'Tue', 'Thu'], start: '09:00', end: '17:00' },
        'Mon',
        '10:00'
      )
      expect(result.authorized).toBe(false)
      expect(result.reasonCode).toBe('DAY_MISMATCH')
      expect(result.message).toBe('Not scheduled on Mon')
    })

    it('[Path 3]: 1 -> 2(False) -> 4(False) -> 6(True) -> 7 -> X | Early arrival before start window', () => {
      const result = policy.evaluateAccess(
        { days: ['Mon', 'Wed', 'Fri'], start: '09:00', end: '17:00' },
        'Mon',
        '08:30'
      )
      expect(result.authorized).toBe(false)
      expect(result.reasonCode).toBe('EARLY_ARRIVAL')
      expect(result.message).toBe('Too early — schedule starts 09:00')
    })

    it('[Path 4]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(True) -> 9 -> X | Late arrival after end window', () => {
      const result = policy.evaluateAccess(
        { days: ['Mon', 'Wed', 'Fri'], start: '09:00', end: '17:00' },
        'Mon',
        '17:30'
      )
      expect(result.authorized).toBe(false)
      expect(result.reasonCode).toBe('LATE_ARRIVAL')
      expect(result.message).toBe('Too late — schedule ended 17:00')
    })

    it('[Path 5]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(False) -> 10 -> X | Fully authorized within window', () => {
      const result = policy.evaluateAccess(
        { days: ['Mon', 'Wed', 'Fri'], start: '09:00', end: '17:00' },
        'Mon',
        '12:30'
      )
      expect(result.authorized).toBe(true)
      expect(result.reasonCode).toBe('AUTHORIZED')
      expect(result.message).toBeUndefined()
    })
  })
})
