import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { App } from '../src/App'
import { SPIN_DURATION_MS } from '../src/hooks/useSpin'

const setup = () => {
  const user = userEvent.setup()
  render(<App />)
  return { user }
}

const getSectionItems = () => within(screen.getByRole('region', { name: /sections/i })).queryAllByRole('listitem')

describe('App', () => {
  afterEach(() => {
    jest.useRealTimers()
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
    jest.useFakeTimers()
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /spin the wheel/i }))

    expect(screen.getByRole('button', { name: /spinning/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Remove Pizza' })).toBeDisabled()

    await act(async () => {
      await jest.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
    })

    const result = screen.getByText(/you got/i)
    expect(['Pizza', 'Sushi', 'Burgers']).toContain(within(result).getByRole('strong').textContent)
    expect(screen.getByRole('button', { name: 'Remove Pizza' })).toBeEnabled()
    expect(screen.getByRole('link', { name: /share on x/i })).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('clears the result when the winning section is removed', async () => {
    jest.useFakeTimers()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /spin the wheel/i }))
    await act(async () => {
      await jest.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
    })

    const winnerName = within(screen.getByText(/you got/i)).getByRole('strong').textContent
    fireEvent.click(screen.getByRole('button', { name: `Remove ${winnerName}` }))

    expect(screen.queryByText(/you got/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /share on x/i })).not.toBeInTheDocument()
  })

  it('keeps the result when another section is removed', async () => {
    jest.useFakeTimers()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /spin the wheel/i }))
    await act(async () => {
      await jest.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
    })

    const winnerName = within(screen.getByText(/you got/i)).getByRole('strong').textContent
    const other = ['Pizza', 'Sushi', 'Burgers'].find((name) => name !== winnerName)
    fireEvent.click(screen.getByRole('button', { name: `Remove ${other}` }))

    expect(screen.getByText(/you got/i)).toBeInTheDocument()
  })

  it('saves sections to localStorage', async () => {
    const { user } = setup()
    await user.type(screen.getByLabelText(/new wheel section/i), 'Ramen{Enter}')
    expect(JSON.parse(localStorage.getItem('wheel-of-fortune.sections') ?? '[]')).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: 'Ramen' })]),
    )
  })
})
