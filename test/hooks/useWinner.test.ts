import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from '@jest/globals'
import { useWinner } from '../../src/hooks/useWinner'
import { SECTIONS } from '../helpers/fixtures'

describe('useWinner', () => {
  it('starts with no winner', () => {
    const { result } = renderHook(() => useWinner())
    expect(result.current.winner).toBeNull()
  })

  it('stores and clears the winner', () => {
    const { result } = renderHook(() => useWinner())
    act(() => result.current.setWinner(SECTIONS[0]!))
    expect(result.current.winner).toEqual(SECTIONS[0])
    act(() => result.current.clearWinner())
    expect(result.current.winner).toBeNull()
  })

  it('clears the winner only when that section is removed', () => {
    const { result } = renderHook(() => useWinner())
    act(() => result.current.setWinner(SECTIONS[0]!))
    act(() => result.current.clearWinnerIfRemoved(SECTIONS[1]!.id))
    expect(result.current.winner).toEqual(SECTIONS[0])
    act(() => result.current.clearWinnerIfRemoved(SECTIONS[0]!.id))
    expect(result.current.winner).toBeNull()
  })
})
