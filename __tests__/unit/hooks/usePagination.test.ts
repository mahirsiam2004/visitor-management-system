import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePagination } from '@/hooks/usePagination'

describe('usePagination hook', () => {
  it('initializes with default options', () => {
    const { result } = renderHook(() => usePagination())

    expect(result.current.page).toBe(1)
    expect(result.current.pageSize).toBe(10)
    expect(result.current.total).toBe(0)
    expect(result.current.totalPages).toBe(0)
  })

  it('calculates totalPages when total is updated', () => {
    const { result } = renderHook(() => usePagination({ pageSize: 5 }))

    act(() => {
      result.current.setTotal(23)
    })

    expect(result.current.total).toBe(23)
    expect(result.current.totalPages).toBe(5) // Math.ceil(23 / 5) = 5
  })

  it('navigates through pages with nextPage, prevPage, firstPage', () => {
    const { result } = renderHook(() => usePagination({ pageSize: 10 }))

    act(() => {
      result.current.setTotal(50) // 5 pages
    })

    act(() => {
      result.current.nextPage()
    })
    expect(result.current.page).toBe(2)

    act(() => {
      result.current.nextPage()
    })
    expect(result.current.page).toBe(3)

    act(() => {
      result.current.prevPage()
    })
    expect(result.current.page).toBe(2)

    act(() => {
      result.current.firstPage()
    })
    expect(result.current.page).toBe(1)
  })

  it('clamps goToPage within valid bounds (1 .. totalPages)', () => {
    const { result } = renderHook(() => usePagination({ pageSize: 10 }))

    act(() => {
      result.current.setTotal(30) // 3 pages
    })

    act(() => {
      result.current.goToPage(99) // beyond upper bound
    })
    expect(result.current.page).toBe(3)

    act(() => {
      result.current.goToPage(-5) // below lower bound
    })
    expect(result.current.page).toBe(1)
  })

  it('resets page to 1 and total to 0 when reset() is invoked', () => {
    const { result } = renderHook(() => usePagination({ pageSize: 10 }))

    act(() => {
      result.current.setTotal(40)
    })
    act(() => {
      result.current.goToPage(4)
    })
    expect(result.current.page).toBe(4)

    act(() => {
      result.current.reset()
    })
    expect(result.current.page).toBe(1)
    expect(result.current.total).toBe(0)
  })
})
