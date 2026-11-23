import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { isOnSchedule } from '@/lib/utils/schedule'

describe('Recurring Visitor Schedule (isOnSchedule)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns true when schedule days is empty or undefined', () => {
    expect(isOnSchedule({} as any)).toEqual({ onSchedule: true })
    expect(isOnSchedule({ days: [] } as any)).toEqual({ onSchedule: true })
  })

  it('rejects access when today is not in schedule.days', () => {
    // 2026-11-23 10:00:00 Dhaka is a Monday (Mon)
    // 2026-11-23T04:00:00Z UTC -> 10:00 AM Dhaka
    vi.setSystemTime(new Date('2026-11-23T04:00:00.000Z'))

    const result = isOnSchedule({
      days: ['Tue', 'Thu'],
      start: '09:00',
      end: '18:00',
    } as any)

    expect(result.onSchedule).toBe(false)
    expect(result.reason).toBe('Not scheduled on Mon')
  })

  it('rejects when arriving before scheduled start time', () => {
    // 2026-11-23T02:00:00Z UTC = 08:00 AM Dhaka (Mon)
    vi.setSystemTime(new Date('2026-11-23T02:00:00.000Z'))

    const result = isOnSchedule({
      days: ['Mon', 'Wed', 'Fri'],
      start: '09:00',
      end: '17:00',
    } as any)

    expect(result.onSchedule).toBe(false)
    expect(result.reason).toContain('Too early — schedule starts 09:00')
  })

  it('rejects when arriving after scheduled end time', () => {
    // 2026-11-23T12:30:00Z UTC = 18:30 (6:30 PM) Dhaka (Mon)
    vi.setSystemTime(new Date('2026-11-23T12:30:00.000Z'))

    const result = isOnSchedule({
      days: ['Mon', 'Wed', 'Fri'],
      start: '09:00',
      end: '17:00',
    } as any)

    expect(result.onSchedule).toBe(false)
    expect(result.reason).toContain('Too late — schedule ended 17:00')
  })

  it('permits access when within allowed day and time range', () => {
    // 2026-11-23T05:00:00Z UTC = 11:00 AM Dhaka (Mon)
    vi.setSystemTime(new Date('2026-11-23T05:00:00.000Z'))

    const result = isOnSchedule({
      days: ['Mon', 'Wed', 'Fri'],
      start: '09:00',
      end: '17:00',
    } as any)

    expect(result.onSchedule).toBe(true)
    expect(result.reason).toBeUndefined()
  })
})
