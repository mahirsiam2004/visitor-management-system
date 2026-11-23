import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDebounce } from '@/hooks/useDebounce'

describe('useDebounce hook', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns initial value immediately on mount', () => {
    const { result } = renderHook(() => useDebounce('initial', 300))
    expect(result.current).toBe('initial')
  })

  it('updates debounced value only after specified delay', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: 'first', delay: 300 },
    })

    rerender({ value: 'second', delay: 300 })
    expect(result.current).toBe('first') // not yet updated

    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(result.current).toBe('first')

    act(() => {
      vi.advanceTimersByTime(2)
    })
    expect(result.current).toBe('second')
  })

  it('resets timer when value changes before delay elapses', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: 'first', delay: 300 },
    })

    rerender({ value: 'second', delay: 300 })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    // Change again before 300ms
    rerender({ value: 'third', delay: 300 })
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(result.current).toBe('first') // neither second nor third should have settled

    act(() => {
      vi.advanceTimersByTime(101)
    })
    expect(result.current).toBe('third')
  })
})
