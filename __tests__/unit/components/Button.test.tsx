import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/button'

describe('Button Component', () => {
  it('renders button with children text', () => {
    render(<Button>Click Me</Button>)
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
  })

  it('applies variant classes correctly', () => {
    const { rerender } = render(<Button variant="destructive">Delete</Button>)
    let btn = screen.getByRole('button')
    expect(btn.className).toContain('bg-red-600')

    rerender(<Button variant="success">Save</Button>)
    btn = screen.getByRole('button')
    expect(btn.className).toContain('bg-emerald-600')

    rerender(<Button variant="outline">Cancel</Button>)
    btn = screen.getByRole('button')
    expect(btn.className).toContain('border-slate-200')
  })

  it('applies size classes correctly', () => {
    const { rerender } = render(<Button size="sm">Small</Button>)
    let btn = screen.getByRole('button')
    expect(btn.className).toContain('h-8')

    rerender(<Button size="lg">Large</Button>)
    btn = screen.getByRole('button')
    expect(btn.className).toContain('h-11')
  })

  it('triggers onClick handler when clicked', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Submit</Button>)

    const btn = screen.getByRole('button')
    await user.click(btn)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not trigger onClick when disabled', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(<Button disabled onClick={handleClick}>Disabled Button</Button>)

    const btn = screen.getByRole('button')
    expect(btn).toBeDisabled()
    await user.click(btn)
    expect(handleClick).not.toHaveBeenCalled()
  })
})
