import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, jest } from '@jest/globals'
import type { WheelSection } from '../../src/types/section'
import { WheelScreen } from '../../src/components/WheelScreen'
import { SECTIONS } from '../helpers/fixtures'

const renderWheel = ({ spinning = false, winner = null }: { spinning?: boolean; winner?: WheelSection | null } = {}) => {
  const handlers = { onSpin: jest.fn<() => void>(), onOpenSettings: jest.fn<() => void>() }
  render(<WheelScreen sections={SECTIONS} rotation={0} spinning={spinning} winner={winner} {...handlers} />)
  return handlers
}

describe('WheelScreen', () => {
  it('shows the wheel without editing controls', () => {
    renderWheel()
    expect(screen.getByRole('img', { name: /wheel with 3 sections/i })).toBeInTheDocument()
    expect(screen.queryByLabelText(/new wheel section/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
  })

  it('spins and switches to settings', async () => {
    const { onSpin, onOpenSettings } = renderWheel()
    await userEvent.click(screen.getByRole('button', { name: /spin the wheel/i }))
    await userEvent.click(screen.getByRole('button', { name: /switch to settings/i }))
    expect(onSpin).toHaveBeenCalledTimes(1)
    expect(onOpenSettings).toHaveBeenCalledTimes(1)
  })

  it('disables both buttons while spinning and hides the result', () => {
    renderWheel({ spinning: true, winner: SECTIONS[0]! })
    expect(screen.getByRole('button', { name: /spinning/i })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: /switch to settings/i })).toBeDisabled()
    expect(screen.queryByText(/you got/i)).not.toBeInTheDocument()
  })

  it('shows the winner and share buttons', () => {
    renderWheel({ winner: SECTIONS[1]! })
    expect(screen.getByText(/you got/i)).toHaveTextContent('You got: Coffee')
    expect(screen.getByRole('link', { name: /share on x/i })).toBeInTheDocument()
  })
})
