import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, jest } from '@jest/globals'
import { SettingsScreen } from '../../src/components/SettingsScreen'
import { SECTIONS } from '../helpers/fixtures'

const renderSettings = (canContinue = true) => {
  const handlers = {
    onAdd: jest.fn<(name: string) => void>(),
    onRemove: jest.fn<(id: string) => void>(),
    onContinue: jest.fn<() => void>(),
  }
  render(<SettingsScreen sections={SECTIONS} canContinue={canContinue} {...handlers} />)
  return handlers
}

describe('SettingsScreen', () => {
  it('shows the form and the sections', () => {
    renderSettings()
    expect(screen.getByRole('heading', { name: /set up your wheel/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/new wheel section/i)).toBeEnabled()
    expect(screen.getAllByRole('listitem')).toHaveLength(SECTIONS.length)
  })

  it('continues to the wheel', async () => {
    const { onContinue } = renderSettings()
    await userEvent.click(screen.getByRole('button', { name: /go to the wheel/i }))
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('shows a neutral hint about the minimum, linked to the button', () => {
    renderSettings()
    const button = screen.getByRole('button', { name: /go to the wheel/i })
    expect(screen.getByText('Add at least 3 sections to go to the wheel.')).toHaveClass('muted')
    expect(button).toHaveAccessibleDescription('Add at least 3 sections to go to the wheel.')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('blocks continuing when not allowed', async () => {
    const { onContinue } = renderSettings(false)
    const button = screen.getByRole('button', { name: /go to the wheel/i })
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(onContinue).not.toHaveBeenCalled()
  })

  it('passes add and remove through', async () => {
    const { onAdd, onRemove } = renderSettings()
    await userEvent.type(screen.getByLabelText(/new wheel section/i), 'Tacos{Enter}')
    await userEvent.click(screen.getByRole('button', { name: 'Remove Coffee' }))
    expect(onAdd).toHaveBeenCalledWith('Tacos')
    expect(onRemove).toHaveBeenCalledWith('2')
  })
})
