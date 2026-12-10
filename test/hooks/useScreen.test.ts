import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from '@jest/globals'
import { useScreen } from '../../src/hooks/useScreen'

describe('useScreen', () => {
  it('starts on the settings screen', () => {
    const { result } = renderHook(() => useScreen(true))
    expect(result.current.screen).toBe('settings')
  })

  it('opens the wheel when allowed and goes back to settings', () => {
    const { result } = renderHook(() => useScreen(true))
    act(() => result.current.openWheel())
    expect(result.current.screen).toBe('wheel')
    act(() => result.current.openSettings())
    expect(result.current.screen).toBe('settings')
  })

  it('does not open the wheel when not allowed', () => {
    const { result } = renderHook(() => useScreen(false))
    act(() => result.current.openWheel())
    expect(result.current.screen).toBe('settings')
  })

  it('falls back to settings when the wheel stops being allowed', () => {
    const { result, rerender } = renderHook(({ allowed }) => useScreen(allowed), { initialProps: { allowed: true } })
    act(() => result.current.openWheel())
    rerender({ allowed: false })
    expect(result.current.screen).toBe('settings')
  })
})
