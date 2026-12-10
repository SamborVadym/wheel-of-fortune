import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, jest } from '@jest/globals'
import { SettingsScreen } from '../../src/components/SettingsScreen'
import { SECTIONS } from '../helpers/fixtures'

const renderSettings = (hint: string | null = null, canContinue = true) => {
  const handlers = {
    onAdd: jest.fn<(name: string) => void>(),
    onRemove: jest.fn<(id: string) => void>(),
    onContinue: jest.fn<() => void>(),
  }
  render(<SettingsScreen sections={SECTIONS} hint={hint} canContinue={canContinue} {...handlers} />)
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

  it('blocks continuing and shows the hint', () => {
    renderSettings('Add 1 more section to continue.', false)
    expect(screen.getByRole('button', { name: /go to the wheel/i })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Add 1 more section to continue.')
  })

  it('blocks continuing without a hint (empty list)', () => {
    renderSettings(null, false)
    expect(screen.getByRole('button', { name: /go to the wheel/i })).toBeDisabled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('passes add and remove through', async () => {
    const { onAdd, onRemove } = renderSettings()
    await userEvent.type(screen.getByLabelText(/new wheel section/i), 'Tacos{Enter}')
    await userEvent.click(screen.getByRole('button', { name: 'Remove Coffee' }))
    expect(onAdd).toHaveBeenCalledWith('Tacos')
    expect(onRemove).toHaveBeenCalledWith('2')
  })
})
