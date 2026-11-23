import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatsCard from '@/components/shared/StatsCard'
import { Users } from 'lucide-react'

describe('StatsCard Component', () => {
  it('renders title, value, and description', () => {
    render(
      <StatsCard
        title="Total Visitors"
        value={128}
        description="+12% from yesterday"
        icon={Users}
        color="blue"
      />
    )

    expect(screen.getByText('Total Visitors')).toBeInTheDocument()
    expect(screen.getByText('128')).toBeInTheDocument()
    expect(screen.getByText('+12% from yesterday')).toBeInTheDocument()
  })

  it('renders skeleton loaders when loading is true', () => {
    const { container } = render(
      <StatsCard
        title="Active Passes"
        value={45}
        icon={Users}
        description="Updated just now"
        loading={true}
      />
    )

    // Skeletons are rendered instead of the value
    expect(screen.queryByText('45')).not.toBeInTheDocument()
    const skeletons = container.querySelectorAll('.animate-pulse')
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('applies color theme class based on color prop', () => {
    render(
      <StatsCard
        title="Overstay Alerts"
        value="3"
        icon={Users}
        color="red"
      />
    )

    const valueEl = screen.getByText('3')
    expect(valueEl.className).toContain('text-red-600')
  })
})
