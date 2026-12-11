import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { useCopyResult } from '../../src/hooks/useCopyResult'

const setClipboard = (writeText: (text: string) => Promise<void>) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
}

describe('useCopyResult', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it('reports copied, then goes back to idle', async () => {
    jest.useFakeTimers()
    const writeText = jest.fn(async (_text: string) => {})
    setClipboard(writeText)
    const { result } = renderHook(() => useCopyResult('hello'))
    await act(() => result.current.copy())
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(result.current.copyState).toBe('copied')
    act(() => {
      jest.advanceTimersByTime(2000)
    })
    expect(result.current.copyState).toBe('idle')
  })

  it('reports failed when the clipboard is unavailable', async () => {
    setClipboard(async () => {
      throw new Error('denied')
    })
    const { result } = renderHook(() => useCopyResult('hello'))
    await act(() => result.current.copy())
    expect(result.current.copyState).toBe('failed')
  })
})
