import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  formatDuration,
  formatDurationMinutes,
  getDhakaToday,
  getDhakaDateOf,
  formatDateTime,
  formatTime,
  formatDate,
  computePassStatus,
  computeVisitStatus,
  countInsideNow,
  countVisitorsToday,
  countCompletedToday,
  getOverstayingLogs,
  groupByDayDhaka,
  groupByHourDhaka,
  groupByMonthDhaka,
  DEFAULT_OVERSTAY_GRACE_MINUTES,
} from '@/lib/visit-status'
import type { EntryLog, GuestPass } from '@/types'

describe('visit-status utility functions', () => {
  describe('Duration formatting', () => {
    it('returns "0m" for 0 or negative milliseconds', () => {
      expect(formatDuration(0)).toBe('0m')
      expect(formatDuration(-5000)).toBe('0m')
    })

    it('formats minutes accurately without days or hours', () => {
      expect(formatDuration(45 * 60_000)).toBe('45m')
      expect(formatDuration(59 * 60_000)).toBe('59m')
    })

    it('formats exact hours and hours with minutes', () => {
      expect(formatDuration(2 * 3600_000)).toBe('2h')
      expect(formatDuration(2 * 3600_000 + 15 * 60_000)).toBe('2h 15m')
    })

    it('formats days and days with hours', () => {
      expect(formatDuration(24 * 3600_000)).toBe('1d')
      expect(formatDuration(26 * 3600_000)).toBe('1d 2h')
      expect(formatDuration(50 * 3600_000 + 30 * 60_000)).toBe('2d 2h')
    })

    it('formats duration in minutes through formatDurationMinutes', () => {
      expect(formatDurationMinutes(30)).toBe('30m')
      expect(formatDurationMinutes(90)).toBe('1h 30m')
    })
  })

  describe('Dhaka timezone date & time helpers', () => {
    it('returns today date in YYYY-MM-DD format for Dhaka', () => {
      const today = getDhakaToday()
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('converts UTC ISO timestamp to Dhaka calendar date (UTC+6)', () => {
      // 2026-05-10T20:00:00Z in UTC is 2026-05-11 02:00:00 in Dhaka (+6h)
      const dhakaDate = getDhakaDateOf('2026-05-10T20:00:00.000Z')
      expect(dhakaDate).toBe('2026-05-11')
    })

    it('returns "—" when inputs to formatters are null or undefined', () => {
      expect(formatDateTime(null)).toBe('—')
      expect(formatDateTime(undefined)).toBe('—')
      expect(formatTime(null)).toBe('—')
      expect(formatDate(null)).toBe('—')
    })

    it('formats date and time accurately in Dhaka timezone', () => {
      const iso = '2026-06-15T08:30:00.000Z' // 14:30 in Dhaka
      const dt = formatDateTime(iso)
      expect(dt).toContain('Jun 15, 2026')
      expect(dt).toContain('02:30 PM')

      const time = formatTime(iso)
      expect(time).toBe('02:30 PM')
    })

    it('handles direct YYYY-MM-DD string in formatDate without date shifting', () => {
      const formatted = formatDate('2026-12-25')
      expect(formatted).toBe('Dec 25, 2026')
    })
  })

  describe('computePassStatus', () => {
    it('returns "revoked" if status is revoked regardless of time', () => {
      const status = computePassStatus({
        status: 'revoked',
        valid_from: '2026-01-01T00:00:00Z',
        expiry_time: '2099-01-01T00:00:00Z',
        allowed_persons: 2,
        entered_count: 0,
      } as GuestPass)
      expect(status).toBe('revoked')
    })

    it('returns "used" when entered_count reaches or exceeds allowed_persons', () => {
      const status = computePassStatus({
        status: 'valid',
        valid_from: '2026-01-01T00:00:00Z',
        expiry_time: '2099-01-01T00:00:00Z',
        allowed_persons: 2,
        entered_count: 2,
      } as GuestPass)
      expect(status).toBe('used')
    })

    it('returns "expired" when status is expired or expiry_time is in the past', () => {
      const pastTime = new Date(Date.now() - 3600_000).toISOString()
      const status = computePassStatus({
        status: 'valid',
        valid_from: '2020-01-01T00:00:00Z',
        expiry_time: pastTime,
        allowed_persons: 2,
        entered_count: 0,
      } as GuestPass)
      expect(status).toBe('expired')
    })

    it('returns "valid" for future expiry and not yet used up', () => {
      const futureTime = new Date(Date.now() + 3600_000).toISOString()
      const status = computePassStatus({
        status: 'valid',
        valid_from: new Date(Date.now() - 60000).toISOString(),
        expiry_time: futureTime,
        allowed_persons: 2,
        entered_count: 1,
      } as GuestPass)
      expect(status).toBe('valid')
    })
  })

  describe('computeVisitStatus', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-11-23T12:00:00.000Z'))
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('identifies visitor who has checked out', () => {
      const log = {
        exit_time: '2026-11-23T11:45:00.000Z',
        expected_exit_at: '2026-11-23T12:30:00.000Z',
        status: 'completed' as const,
      }
      const result = computeVisitStatus(log)
      expect(result.isInside).toBe(false)
      expect(result.isOverstay).toBe(false)
      expect(result.showCheckOut).toBe(false)
    })

    it('identifies active visitor inside and within scheduled time', () => {
      const log = {
        exit_time: null,
        expected_exit_at: '2026-11-23T12:30:00.000Z', // 30 min in the future
        status: 'inside' as const,
      }
      const result = computeVisitStatus(log)
      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(false)
      expect(result.showCheckOut).toBe(true)
      expect(result.overstayMinutes).toBe(0)
    })

    it('respects grace period before marking as overstay', () => {
      // Expected exit at 11:50:00 (10 minutes ago). Default grace is 15 minutes.
      const log = {
        exit_time: null,
        expected_exit_at: '2026-11-23T11:50:00.000Z',
        status: 'inside' as const,
      }
      const result = computeVisitStatus(log, DEFAULT_OVERSTAY_GRACE_MINUTES)
      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(false) // 10 min < 15 min grace
    })

    it('marks visitor as overstay when beyond expected exit + grace period', () => {
      // Expected exit was 11:30:00 (30 min ago). Grace is 15 min. (30 > 15 => overstay)
      const log = {
        exit_time: null,
        expected_exit_at: '2026-11-23T11:30:00.000Z',
        status: 'overstay' as const,
      }
      const result = computeVisitStatus(log, 15)
      expect(result.isInside).toBe(true)
      expect(result.isOverstay).toBe(true)
      expect(result.overstayMinutes).toBe(30)
      expect(result.overstayLabel).toBe('Over by 30m')
      expect(result.showCheckOut).toBe(true)
    })
  })

  describe('Dashboard aggregations & Filtering', () => {
    it('counts visitors currently inside', () => {
      const logs = [
        { exit_time: null },
        { exit_time: '2026-11-23T10:00:00Z' },
        { exit_time: null },
      ]
      expect(countInsideNow(logs)).toBe(2)
    })

    it('counts visitors arriving today in Dhaka timezone', () => {
      const today = getDhakaToday()
      const logs = [
        { entry_time: `${today}T04:00:00.000Z` },
        { entry_time: '2020-01-01T04:00:00.000Z' },
      ]
      expect(countVisitorsToday(logs)).toBe(1)
    })

    it('counts manual checkouts completed today in Dhaka timezone', () => {
      const today = getDhakaToday()
      const logs = [
        { exit_time: `${today}T05:00:00.000Z`, checkout_type: 'manual' as const },
        { exit_time: `${today}T06:00:00.000Z`, checkout_type: 'auto_closed' as const },
        { exit_time: null, checkout_type: null },
      ]
      expect(countCompletedToday(logs)).toBe(1)
    })

    it('filters overstaying logs using getOverstayingLogs', () => {
      const pastExpected = new Date(Date.now() - 60 * 60_000).toISOString()
      const futureExpected = new Date(Date.now() + 60 * 60_000).toISOString()

      const logs = [
        { exit_time: null, expected_exit_at: pastExpected, status: 'overstay' as const },
        { exit_time: null, expected_exit_at: futureExpected, status: 'inside' as const },
        { exit_time: '2026-11-23T10:00:00Z', expected_exit_at: pastExpected, status: 'completed' as const },
      ]
      const overstayers = getOverstayingLogs(logs, 15)
      expect(overstayers).toHaveLength(1)
      expect(overstayers[0].expected_exit_at).toBe(pastExpected)
    })
  })

  describe('Dhaka Analytics Grouping', () => {
    it('groups entries by Dhaka calendar day', () => {
      const entries = [
        { ts: '2026-05-01T02:00:00.000Z' },
        { ts: '2026-05-01T04:00:00.000Z' },
        { ts: '2026-05-02T02:00:00.000Z' },
      ]
      const grouped = groupByDayDhaka(entries)
      expect(grouped['2026-05-01']).toBe(2)
      expect(grouped['2026-05-02']).toBe(1)
    })

    it('groups entries by Dhaka hour-of-day', () => {
      // 06:00 UTC = 12:00 Dhaka (UTC+6)
      const entries = [
        { ts: '2026-05-01T06:15:00.000Z' },
        { ts: '2026-05-01T06:45:00.000Z' },
        { ts: '2026-05-01T08:00:00.000Z' },
      ]
      const grouped = groupByHourDhaka(entries)
      expect(grouped[12]).toBe(2)
      expect(grouped[14]).toBe(1)
    })

    it('groups entries by Dhaka month YYYY-MM', () => {
      const entries = [
        { ts: '2026-03-10T10:00:00.000Z' },
        { ts: '2026-03-25T10:00:00.000Z' },
        { ts: '2026-04-01T10:00:00.000Z' },
      ]
      const grouped = groupByMonthDhaka(entries)
      expect(grouped['2026-03']).toBe(2)
      expect(grouped['2026-04']).toBe(1)
    })
  })
})
