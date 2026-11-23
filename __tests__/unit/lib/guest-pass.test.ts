import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  generateQRToken,
  generateGuestId,
  buildQRUrl,
  buildPassUrl,
  calculateExpiryTime,
  isPassExpired,
  getComputedPassStatus,
  getPassTimeRemaining,
  formatDateTime,
  formatDate,
  formatTime,
  calculateVisitDuration,
  getOverstayMinutes,
  getTodayString,
  normalizeBdPhone,
  generateGateCode,
  calculateValidFrom,
} from '@/lib/utils/guest-pass'

describe('Guest Pass Utility Functions', () => {
  describe('Identifiers and URLs', () => {
    it('generates a valid UUID v4 token', () => {
      const token = generateQRToken()
      expect(token).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      )
    })

    it('generates a properly formatted guest ID with G- prefix', () => {
      const guestId = generateGuestId()
      expect(guestId).toMatch(/^G-[A-Z0-9]+-[A-Z0-9]+$/)
    })

    it('builds full QR verification URL with token', () => {
      const token = '123e4567-e89b-12d3-a456-426614174000'
      const url = buildQRUrl(token)
      expect(url).toContain(`/verify/${token}`)
    })

    it('builds full pass share URL with token', () => {
      const token = '123e4567-e89b-12d3-a456-426614174000'
      const url = buildPassUrl(token)
      expect(url).toContain(`/pass/${token}`)
    })
  })

  describe('Expiry, Validity and Buffer calculations', () => {
    it('calculates expiry time using Dhaka timezone (+06:00)', () => {
      // 2026-06-01 10:00:00 +06:00 -> 04:00:00 UTC. Adding 4 hours -> 08:00:00 UTC
      const expiry = calculateExpiryTime('2026-06-01', '10:00', 4)
      expect(expiry.toISOString()).toBe('2026-06-01T08:00:00.000Z')
    })

    it('throws error when invalid date/time string is passed to calculateExpiryTime', () => {
      expect(() => calculateExpiryTime('invalid-date', '99:99', 2)).toThrow()
    })

    it('calculates valid_from with buffer minutes', () => {
      // 2026-06-01 10:00:00 +06:00 (04:00:00 UTC) with 30 min buffer -> 03:30:00 UTC
      const validFrom = calculateValidFrom('2026-06-01', '10:00', 30)
      expect(validFrom.toISOString()).toBe('2026-06-01T03:30:00.000Z')
    })

    it('correctly detects if pass is expired', () => {
      const past = new Date(Date.now() - 60000).toISOString()
      const future = new Date(Date.now() + 60000).toISOString()
      expect(isPassExpired(past)).toBe(true)
      expect(isPassExpired(future)).toBe(false)
    })

    it('determines computed pass status according to priority', () => {
      expect(getComputedPassStatus({ status: 'revoked', expiry_time: '2099-01-01T00:00:00Z' })).toBe('revoked')
      expect(getComputedPassStatus({ status: 'used', expiry_time: '2099-01-01T00:00:00Z' })).toBe('used')
      expect(getComputedPassStatus({ status: 'valid', expiry_time: '2020-01-01T00:00:00Z' })).toBe('expired')
      expect(getComputedPassStatus({ status: 'valid', expiry_time: '2099-01-01T00:00:00Z' })).toBe('valid')
    })
  })

  describe('Time remaining and visit durations', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-11-23T12:00:00.000Z'))
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('reports "Expired" when expiry is past', () => {
      expect(getPassTimeRemaining('2026-11-23T11:59:00.000Z')).toBe('Expired')
    })

    it('reports minutes remaining when less than 1 hour', () => {
      expect(getPassTimeRemaining('2026-11-23T12:25:00.000Z')).toBe('25m remaining')
    })

    it('reports hours and minutes remaining when greater than 1 hour', () => {
      expect(getPassTimeRemaining('2026-11-23T14:45:00.000Z')).toBe('2h 45m remaining')
    })

    it('calculates visit duration between entry and exit timestamps', () => {
      const entry = '2026-11-23T08:00:00.000Z'
      const exit1 = '2026-11-23T08:35:00.000Z'
      const exit2 = '2026-11-23T10:00:00.000Z'
      const exit3 = '2026-11-23T10:45:00.000Z'

      expect(calculateVisitDuration(entry, exit1)).toBe('35m')
      expect(calculateVisitDuration(entry, exit2)).toBe('2h')
      expect(calculateVisitDuration(entry, exit3)).toBe('2h 45m')
    })

    it('calculates overstay minutes properly', () => {
      // System time is 12:00:00. Expected exit was 11:30:00 -> 30 min overstay
      expect(getOverstayMinutes('2026-11-23T11:30:00.000Z')).toBe(30)
      // Future expected exit -> 0 min overstay
      expect(getOverstayMinutes('2026-11-23T12:30:00.000Z')).toBe(0)
    })
  })

  describe('Date & Time formatting', () => {
    it('returns "—" for empty date strings', () => {
      expect(formatDateTime('')).toBe('—')
      expect(formatDate('')).toBe('—')
      expect(formatTime('')).toBe('—')
    })

    it('returns today string in YYYY-MM-DD format for Dhaka', () => {
      expect(getTodayString()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('formats plain HH:MM time correctly', () => {
      const formatted = formatTime('14:30')
      expect(formatted).toMatch(/02:30\s*PM/i)
    })

    it('formats ISO time with T correctly', () => {
      const formatted = formatTime('2026-11-23T08:30:00.000Z')
      expect(formatted).toMatch(/02:30\s*PM/i)
    })

    it('formats date from both plain YYYY-MM-DD and ISO string', () => {
      expect(formatDate('2026-12-25')).toBe('Dec 25, 2026')
      expect(formatDate('2026-12-25T04:00:00.000Z')).toBe('Dec 25, 2026')
    })
  })

  describe('normalizeBdPhone', () => {
    it('formats 11-digit number starting with 01 to +8801...', () => {
      expect(normalizeBdPhone('01712345678')).toBe('+8801712345678')
    })

    it('formats 13-digit number starting with 8801 to +8801...', () => {
      expect(normalizeBdPhone('8801712345678')).toBe('+8801712345678')
    })

    it('formats other numbers with leading +', () => {
      expect(normalizeBdPhone('14155552671')).toBe('+14155552671')
    })

    it('removes spaces, hyphens, and brackets', () => {
      expect(normalizeBdPhone('(017) 12-345 678')).toBe('+8801712345678')
    })
  })

  describe('generateGateCode', () => {
    it('generates a 6-digit numeric string between 100000 and 999999', () => {
      for (let i = 0; i < 50; i++) {
        const code = generateGateCode()
        expect(code).toMatch(/^\d{6}$/)
        const num = parseInt(code, 10)
        expect(num).toBeGreaterThanOrEqual(100000)
        expect(num).toBeLessThanOrEqual(999999)
      }
    })
  })
})
