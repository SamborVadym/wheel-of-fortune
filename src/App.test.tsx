import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { SPIN_DURATION_MS } from './hooks/useSpin'

const setup = () => {
  const user = userEvent.setup()
  render(<App />)
  return { user }
}

const getSectionItems = () => within(screen.getByRole('region', { name: /sections/i })).queryAllByRole('listitem')

describe('App', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the default sections', () => {
    setup()
    expect(getSectionItems()).toHaveLength(3)
    expect(screen.getByRole('button', { name: /spin the wheel/i })).toBeEnabled()
  })

  it('adds a section with Enter and trims it', async () => {
    const { user } = setup()
    await user.type(screen.getByLabelText(/new wheel section/i), '  Tacos  {Enter}')
    expect(screen.getByText('Tacos')).toBeInTheDocument()
    expect(getSectionItems()).toHaveLength(4)
    expect(screen.getByLabelText(/new wheel section/i)).toHaveValue('')
  })

  it('does not add whitespace or duplicates', async () => {
    const { user } = setup()
    const input = screen.getByLabelText(/new wheel section/i)
    const addButton = screen.getByRole('button', { name: 'Add' })

    await user.type(input, '   ')
    expect(addButton).toBeDisabled()

    await user.clear(input)
    await user.type(input, 'pizza')
    expect(addButton).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent(/already/i)
  })

  it('blocks spinning below the minimum and explains why', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Remove Pizza' }))
    await user.click(screen.getByRole('button', { name: 'Remove Sushi' }))

    expect(screen.getByRole('button', { name: /spin the wheel/i })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent(/add 1 more section/i)
  })

  it('locks editing while spinning and announces a winner from the list', async () => {
    vi.useFakeTimers()
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /spin the wheel/i }))

    expect(screen.getByRole('button', { name: /spinning/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Remove Pizza' })).toBeDisabled()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
    })

    const result = screen.getByText(/you got/i)
    expect(['Pizza', 'Sushi', 'Burgers']).toContain(within(result).getByRole('strong').textContent)
    expect(screen.getByRole('button', { name: 'Remove Pizza' })).toBeEnabled()
    expect(screen.getByRole('link', { name: /share on x/i })).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('saves sections to localStorage', async () => {
    const { user } = setup()
    await user.type(screen.getByLabelText(/new wheel section/i), 'Ramen{Enter}')
    expect(JSON.parse(localStorage.getItem('wheel-of-fortune.sections') ?? '[]')).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: 'Ramen' })]),
    )
  })
})
