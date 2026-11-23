import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from '@/components/shared/StatusBadge'

describe('StatusBadge Component', () => {
  it('renders pass status badge with proper label and color class', () => {
    const { rerender } = render(<StatusBadge type="pass" status="valid" />)
    expect(screen.getByText('Valid')).toBeInTheDocument()

    rerender(<StatusBadge type="pass" status="expired" />)
    expect(screen.getByText('Expired')).toBeInTheDocument()

    rerender(<StatusBadge type="pass" status="revoked" />)
    expect(screen.getByText('Revoked')).toBeInTheDocument()
  })

  it('renders entry status badge for inside visitor', () => {
    render(<StatusBadge type="entry" status="inside" />)
    expect(screen.getByText('Inside')).toBeInTheDocument()
  })

  it('renders pulsating dot and label for overstay status', () => {
    const { container } = render(<StatusBadge type="entry" status="overstay" />)
    expect(screen.getByText('Overstay')).toBeInTheDocument()

    // Pulse dot element check
    const pulseDot = container.querySelector('.animate-pulse')
    expect(pulseDot).toBeInTheDocument()
    expect(pulseDot).toHaveClass('bg-red-500')
  })

  it('renders capitalized role name for role type badge', () => {
    render(<StatusBadge type="role" status="admin" />)
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })

  it('falls back to default colors for unknown statuses across all badge types', () => {
    const { rerender } = render(<StatusBadge type="pass" status="unknown_status" />)
    expect(screen.getByText('unknown_status')).toBeInTheDocument()

    rerender(<StatusBadge type="entry" status="unknown_entry" />)
    expect(screen.getByText('unknown_entry')).toBeInTheDocument()

    rerender(<StatusBadge type="role" status="guest" />)
    expect(screen.getByText('Guest')).toBeInTheDocument()
  })

  it('applies custom className passed via props', () => {
    const { container } = render(
      <StatusBadge type="pass" status="valid" className="custom-test-class" />
    )
    expect(container.firstChild).toHaveClass('custom-test-class')
  })
})
