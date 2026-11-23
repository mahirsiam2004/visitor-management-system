import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EmptyState from '@/components/shared/EmptyState'
import { Inbox } from 'lucide-react'

describe('EmptyState Component', () => {
  it('renders title and icon', () => {
    render(<EmptyState icon={Inbox} title="No visitors found" />)
    expect(screen.getByText('No visitors found')).toBeInTheDocument()
  })

  it('renders optional description when provided', () => {
    render(
      <EmptyState
        icon={Inbox}
        title="No entries"
        description="Try adjusting your filter or search query."
      />
    )
    expect(
      screen.getByText('Try adjusting your filter or search query.')
    ).toBeInTheDocument()
  })

  it('renders action button and calls callback when clicked', async () => {
    const user = userEvent.setup()
    const handleAction = vi.fn()

    render(
      <EmptyState
        icon={Inbox}
        title="No passes yet"
        action={{ label: 'Create New Pass', onClick: handleAction }}
      />
    )

    const btn = screen.getByRole('button', { name: /create new pass/i })
    expect(btn).toBeInTheDocument()

    await user.click(btn)
    expect(handleAction).toHaveBeenCalledTimes(1)
  })
})
