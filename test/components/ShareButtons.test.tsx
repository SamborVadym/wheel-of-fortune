import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { ShareButtons } from '../../src/components/ShareButtons'

const mockClipboard = (writeText: (text: string) => Promise<void>) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
}

describe('ShareButtons', () => {
  afterEach(() => {
    jest.useRealTimers()
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
  })

  it('renders encoded share links that open safely in a new tab', () => {
    render(<ShareButtons result="Fish & chips" />)
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(4)
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    const xUrl = new URL(screen.getByRole('link', { name: /share on x/i }).getAttribute('href')!)
    expect(xUrl.searchParams.get('text')).toContain('Fish & chips')
    expect(xUrl.searchParams.get('url')).toBe(`${window.location.origin}${window.location.pathname}`)
  })

  it('copies the result and resets the label after 2 seconds', async () => {
    jest.useFakeTimers()
    const writeText = jest.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    mockClipboard(writeText)
    render(<ShareButtons result="Pizza" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy result/i }))
    })
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Pizza'))
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('button', { name: /copy result/i })).toBeInTheDocument()
  })

  it('says so when copying fails', async () => {
    mockClipboard(jest.fn<(text: string) => Promise<void>>().mockRejectedValue(new Error('denied')))
    render(<ShareButtons result="Pizza" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy result/i }))
    })
    expect(screen.getByRole('button', { name: 'Copy failed' })).toBeInTheDocument()
  })

  it('handles a missing clipboard API (plain http)', async () => {
    render(<ShareButtons result="Pizza" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy result/i }))
    })
    expect(screen.getByRole('button', { name: 'Copy failed' })).toBeInTheDocument()
  })
})
