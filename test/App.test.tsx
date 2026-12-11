import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { App } from '../src/App'
import { SPIN_DURATION_MS } from '../src/hooks/useSpin'

const STORAGE_KEY = 'wheel-of-fortune.sections'
const NAMES = ['Tea', 'Coffee', 'Juice']

const saveSections = (names: string[]) => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(names.map((name, index) => ({ id: String(index), name }))))
}

const getInput = () => screen.getByLabelText(/new wheel section/i)
const getContinueButton = () => screen.getByRole('button', { name: /go to the wheel/i })

const openWheelWithThreeSections = () => {
  saveSections(NAMES)
  render(<App />)
  fireEvent.click(getContinueButton())
}

const spinToEnd = async () => {
  fireEvent.click(screen.getByRole('button', { name: /spin the wheel/i }))
  await act(async () => {
    await jest.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
  })
  return within(screen.getByText(/you got/i)).getByRole('strong').textContent
}

describe('App', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  describe('settings screen', () => {
    it('starts on an empty settings screen with the continue button locked', () => {
      render(<App />)
      expect(screen.getByRole('heading', { name: /set up your wheel/i })).toBeInTheDocument()
      expect(screen.getByText(/please set up sections/i)).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: /sections \(/i })).not.toBeInTheDocument()
      expect(getContinueButton()).toBeDisabled()
      expect(screen.getByText(/add at least 3 sections/i)).toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('shows the empty message again when the last section is removed', async () => {
      const user = userEvent.setup()
      render(<App />)
      await user.type(getInput(), 'Tea{Enter}')
      expect(screen.queryByText(/please set up sections/i)).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Remove Tea' }))
      expect(screen.getByText(/please set up sections/i)).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: /sections \(/i })).not.toBeInTheDocument()
      expect(getContinueButton()).toBeDisabled()
    })

    it('ignores and removes sections saved in localStorage by a previous version', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(['Pizza', 'Sushi', 'Burgers'].map((name) => ({ id: name, name }))),
      )
      render(<App />)
      expect(screen.getByText(/please set up sections/i)).toBeInTheDocument()
      expect(getContinueButton()).toBeDisabled()
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    })

    it('unlocks the wheel at 3 sections', async () => {
      const user = userEvent.setup()
      render(<App />)

      await user.type(getInput(), 'Tea{Enter}')
      expect(screen.queryByText(/please set up sections/i)).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Sections (1)' })).toBeInTheDocument()
      expect(getContinueButton()).toBeDisabled()

      await user.type(getInput(), '  Coffee  {Enter}')
      expect(getContinueButton()).toBeDisabled()

      await user.type(getInput(), 'Juice{Enter}')
      expect(getContinueButton()).toBeEnabled()
      expect(screen.getByText('Coffee')).toBeInTheDocument()
    })

    it('rejects whitespace and duplicates', async () => {
      const user = userEvent.setup()
      saveSections(NAMES)
      render(<App />)
      const addButton = screen.getByRole('button', { name: 'Add' })

      await user.type(getInput(), '   ')
      expect(addButton).toBeDisabled()

      await user.clear(getInput())
      await user.type(getInput(), 'tea')
      expect(addButton).toBeDisabled()
      expect(screen.getByRole('alert')).toHaveTextContent(/already/i)
    })

    it('saves sections to sessionStorage', async () => {
      const user = userEvent.setup()
      render(<App />)
      await user.type(getInput(), 'Ramen{Enter}')
      expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([
        expect.objectContaining({ name: 'Ramen' }),
      ])
    })
  })

  describe('wheel screen', () => {
    it('moves focus to the new screen heading when switching screens', () => {
      saveSections(NAMES)
      render(<App />)
      // No focus is moved on first load.
      expect(document.body).toHaveFocus()

      fireEvent.click(getContinueButton())
      expect(screen.getByRole('heading', { name: /spin the wheel/i })).toHaveFocus()

      fireEvent.click(screen.getByRole('button', { name: /switch to settings/i }))
      expect(screen.getByRole('heading', { name: /set up your wheel/i })).toHaveFocus()
    })

    it('shows the wheel after continuing', () => {
      openWheelWithThreeSections()
      expect(screen.getByRole('img', { name: /wheel with 3 sections/i })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: /set up your wheel/i })).not.toBeInTheDocument()
    })

    it('locks the buttons while spinning and announces a winner from the list', async () => {
      jest.useFakeTimers()
      openWheelWithThreeSections()

      const spinButton = screen.getByRole('button', { name: /spin the wheel/i })
      spinButton.focus()
      fireEvent.click(spinButton)
      expect(spinButton).toHaveTextContent(/spinning/i)
      expect(spinButton).toHaveAttribute('aria-disabled', 'true')
      // The button keeps keyboard focus, and pressing it again mid-spin does nothing.
      expect(spinButton).toHaveFocus()
      fireEvent.click(spinButton)
      expect(spinButton).toHaveTextContent(/spinning/i)
      expect(screen.getByRole('button', { name: /switch to settings/i })).toBeDisabled()

      await act(async () => {
        await jest.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
      })

      const winner = within(screen.getByText(/you got/i)).getByRole('strong').textContent
      expect(NAMES).toContain(winner)
      expect(screen.getByRole('button', { name: /switch to settings/i })).toBeEnabled()
      expect(spinButton).toHaveAttribute('aria-disabled', 'false')
      expect(spinButton).toHaveFocus()
      expect(screen.getByRole('link', { name: /share on x/i })).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('switches to settings, changes the sections and comes back', async () => {
      const user = userEvent.setup()
      openWheelWithThreeSections()

      await user.click(screen.getByRole('button', { name: /switch to settings/i }))
      expect(screen.getByRole('heading', { name: /set up your wheel/i })).toBeInTheDocument()

      await user.type(getInput(), 'Tacos{Enter}')
      await user.click(getContinueButton())

      expect(screen.getByRole('img', { name: /wheel with 4 sections: .*tacos/i })).toBeInTheDocument()
    })

    it('cannot go back to the wheel after dropping below 3 sections', async () => {
      const user = userEvent.setup()
      openWheelWithThreeSections()

      await user.click(screen.getByRole('button', { name: /switch to settings/i }))
      await user.click(screen.getByRole('button', { name: 'Remove Tea' }))

      expect(getContinueButton()).toBeDisabled()
      expect(screen.getByText(/add at least 3 sections/i)).toBeInTheDocument()
    })

    it('clears the result when the winning section is removed in settings', async () => {
      jest.useFakeTimers()
      saveSections([...NAMES, 'Tacos'])
      render(<App />)
      fireEvent.click(getContinueButton())
      const winner = await spinToEnd()

      fireEvent.click(screen.getByRole('button', { name: /switch to settings/i }))
      fireEvent.click(screen.getByRole('button', { name: `Remove ${winner}` }))
      fireEvent.click(getContinueButton())

      expect(screen.queryByText(/you got/i)).not.toBeInTheDocument()
    })

    it('clears the result when another section is removed, because the segments move', async () => {
      jest.useFakeTimers()
      saveSections([...NAMES, 'Tacos'])
      render(<App />)
      fireEvent.click(getContinueButton())
      const winner = await spinToEnd()
      const other = [...NAMES, 'Tacos'].find((name) => name !== winner)

      fireEvent.click(screen.getByRole('button', { name: /switch to settings/i }))
      fireEvent.click(screen.getByRole('button', { name: `Remove ${other}` }))
      fireEvent.click(getContinueButton())

      expect(screen.queryByText(/you got/i)).not.toBeInTheDocument()
    })

    it('clears the result when a section is added, because the segments move', async () => {
      jest.useFakeTimers()
      openWheelWithThreeSections()
      await spinToEnd()

      fireEvent.click(screen.getByRole('button', { name: /switch to settings/i }))
      fireEvent.change(getInput(), { target: { value: 'Tacos' } })
      fireEvent.submit(getInput().closest('form')!)
      fireEvent.click(getContinueButton())

      expect(screen.queryByText(/you got/i)).not.toBeInTheDocument()
    })
  })
})
