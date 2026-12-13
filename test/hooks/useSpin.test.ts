import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { WheelSection } from '../../src/types/section'
import { SECTIONS } from '../helpers/fixtures'
import { SPIN_DURATION_MS, useSpin } from '../../src/hooks/useSpin'

const setup = () => {
  const onFinish = jest.fn<(winner: WheelSection) => void>()
  const hook = renderHook(() => useSpin(onFinish))
  return { onFinish, ...hook }
}

const advance = async (ms: number) => {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })
}

describe('useSpin', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('starts idle', () => {
    const { result } = setup()
    expect(result.current.spinning).toBe(false)
    expect(result.current.rotation).toBe(0)
  })

  it('spins forward, stops after the duration and reports one winner from the list', async () => {
    const { result, onFinish } = setup()

    act(() => result.current.spin(SECTIONS))
    expect(result.current.spinning).toBe(true)

    await advance(SPIN_DURATION_MS / 2)
    const midRotation = result.current.rotation
    expect(midRotation).toBeGreaterThan(0)
    expect(onFinish).not.toHaveBeenCalled()

    await advance(SPIN_DURATION_MS)
    expect(result.current.spinning).toBe(false)
    expect(result.current.rotation).toBeGreaterThan(midRotation)
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(SECTIONS).toContainEqual(onFinish.mock.calls[0]![0])
  })

  it('lands on the section that the random pick chose', async () => {
    // randomIndex reads crypto; force index 2 of 3 and the middle of the segment.
    jest.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation((array) => {
      ;(array as unknown as Uint32Array)[0] = Math.floor((2.5 / 3) * 2 ** 32)
      return array
    })
    jest.spyOn(Math, 'random').mockReturnValue(0.5)
    const { result, onFinish } = setup()

    act(() => result.current.spin(SECTIONS))
    await advance(SPIN_DURATION_MS + 100)

    expect(onFinish).toHaveBeenCalledWith(SECTIONS[2]!)
  })

  it('ignores a second spin while one is running', async () => {
    const { result, onFinish } = setup()

    act(() => result.current.spin(SECTIONS))
    await advance(1000)
    const rotation = result.current.rotation
    act(() => result.current.spin(SECTIONS))
    await advance(SPIN_DURATION_MS)

    expect(result.current.rotation).toBeGreaterThan(rotation)
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('does nothing for an empty list', async () => {
    const { result, onFinish } = setup()
    act(() => result.current.spin([]))
    await advance(SPIN_DURATION_MS + 100)
    expect(result.current.spinning).toBe(false)
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('keeps the snapshot even if the caller mutates the list afterwards', async () => {
    const { result, onFinish } = setup()
    const sections = [...SECTIONS]
    act(() => result.current.spin(sections))
    sections.length = 0
    await advance(SPIN_DURATION_MS + 100)
    expect(SECTIONS).toContainEqual(onFinish.mock.calls[0]![0])
  })

  it('stops the animation when unmounted', async () => {
    const cancel = jest.spyOn(globalThis, 'cancelAnimationFrame')
    const { result, unmount, onFinish } = setup()
    act(() => result.current.spin(SECTIONS))
    unmount()
    expect(cancel).toHaveBeenCalled()
    await jest.advanceTimersByTimeAsync(SPIN_DURATION_MS + 100)
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('starts the next spin from where the last one stopped', async () => {
    const { result } = setup()
    act(() => result.current.spin(SECTIONS))
    await advance(SPIN_DURATION_MS + 100)
    const firstStop = result.current.rotation

    act(() => result.current.spin(SECTIONS))
    await advance(16)
    expect(result.current.rotation).toBeGreaterThanOrEqual(firstStop)
  })
})
