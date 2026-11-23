import { describe, it, expect, vi } from 'vitest'
import {
  cn,
  formatCurrency,
  truncate,
  slugify,
  getInitials,
  debounce,
  downloadCSV,
} from '@/lib/utils'

describe('General Utilities (lib/utils.ts)', () => {
  describe('cn (Tailwind class merger)', () => {
    it('merges class names correctly', () => {
      expect(cn('px-2 py-1', 'bg-blue-500')).toBe('px-2 py-1 bg-blue-500')
    })

    it('resolves conflicting Tailwind utility classes', () => {
      expect(cn('p-4', 'p-2')).toBe('p-2')
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
    })

    it('ignores falsy, null, or undefined values', () => {
      expect(cn('btn', false && 'hidden', null, undefined, 'active')).toBe('btn active')
    })
  })

  describe('formatCurrency', () => {
    it('formats number into USD currency string', () => {
      const formatted = formatCurrency(1500)
      expect(formatted).toContain('$1,500.00')
    })

    it('handles zero and decimal values', () => {
      expect(formatCurrency(0)).toContain('$0.00')
      expect(formatCurrency(49.99)).toContain('$49.99')
    })
  })

  describe('truncate', () => {
    it('returns original string if length is less than or equal to limit', () => {
      expect(truncate('Hello', 10)).toBe('Hello')
      expect(truncate('Exact', 5)).toBe('Exact')
    })

    it('truncates longer string and appends ellipsis', () => {
      expect(truncate('Hello World and Welcome', 11)).toBe('Hello World...')
    })
  })

  describe('slugify', () => {
    it('converts title to lowercase url-safe slug', () => {
      expect(slugify('Hello World 123')).toBe('hello-world-123')
    })

    it('removes special punctuation and trims excess dashes', () => {
      expect(slugify('  --Guest Pass #2026--  ')).toBe('guest-pass-2026')
    })
  })

  describe('getInitials', () => {
    it('extracts up to 2 uppercase initials from full names', () => {
      expect(getInitials('Mahir Siam')).toBe('MS')
      expect(getInitials('John')).toBe('J')
      expect(getInitials('First Middle Last')).toBe('FM')
    })

    it('handles lowercase input and capitalizes', () => {
      expect(getInitials('jane doe')).toBe('JD')
    })
  })

  describe('debounce', () => {
    it('delays execution and collapses rapid calls', () => {
      vi.useFakeTimers()
      const fn = vi.fn()
      const debounced = debounce(fn, 200)

      debounced('call 1')
      debounced('call 2')
      debounced('call 3')

      expect(fn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(199)
      expect(fn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(2)
      expect(fn).toHaveBeenCalledTimes(1)
      expect(fn).toHaveBeenCalledWith('call 3')

      vi.useRealTimers()
    })
  })

  describe('downloadCSV', () => {
    it('does nothing when data array is empty', () => {
      const appendSpy = vi.spyOn(document.body, 'appendChild')
      downloadCSV([], 'test')
      expect(appendSpy).not.toHaveBeenCalled()
      appendSpy.mockRestore()
    })

    it('creates download anchor, appends to body, clicks, and cleans up', () => {
      const appendSpy = vi.spyOn(document.body, 'appendChild')
      const removeSpy = vi.spyOn(document.body, 'removeChild')
      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

      const data = [
        { name: 'John Doe', apartment: 'A-101' },
        { name: 'Jane "Quoted" Smith', apartment: 'B-202' },
      ]

      downloadCSV(data, 'visitors')

      expect(appendSpy).toHaveBeenCalled()
      expect(clickSpy).toHaveBeenCalled()
      expect(removeSpy).toHaveBeenCalled()

      appendSpy.mockRestore()
      removeSpy.mockRestore()
      clickSpy.mockRestore()
    })
  })
})
