import { describe, expect, it, jest } from '@jest/globals'
import {
  easeOutCubic,
  FULL_TURN,
  getSegmentAngle,
  getSegmentIndexAtPointer,
  getSpinTarget,
  normalizeAngle,
  randomIndex,
} from '../../src/utils/wheelMath'

describe('normalizeAngle', () => {
  it('maps any angle into [0, 2π)', () => {
    expect(normalizeAngle(0)).toBe(0)
    expect(normalizeAngle(FULL_TURN)).toBe(0)
    expect(normalizeAngle(-Math.PI / 2)).toBeCloseTo((3 * Math.PI) / 2)
    expect(normalizeAngle(5 * FULL_TURN + 1)).toBeCloseTo(1)
  })
})

describe('getSegmentIndexAtPointer', () => {
  it('returns segment 0 with no rotation', () => {
    expect(getSegmentIndexAtPointer(0, 4)).toBe(0)
  })

  it('moves to the previous segments as the wheel turns forward', () => {
    const quarter = getSegmentAngle(4)
    // Turning forward by just over one segment brings the last segment under the pointer.
    expect(getSegmentIndexAtPointer(quarter * 0.5, 4)).toBe(3)
    expect(getSegmentIndexAtPointer(quarter * 1.5, 4)).toBe(2)
  })

  it('handles many full turns and negative angles', () => {
    expect(getSegmentIndexAtPointer(10 * FULL_TURN, 3)).toBe(0)
    expect(getSegmentIndexAtPointer(-getSegmentAngle(3) * 1.5, 3)).toBe(1)
  })
})

describe('getSpinTarget', () => {
  it.each([2, 3, 7, 24])('lands on every winner for %i segments', (segmentCount) => {
    for (let winnerIndex = 0; winnerIndex < segmentCount; winnerIndex += 1) {
      for (const offsetInSegment of [0, 0.5, 1]) {
        for (const currentRotation of [0, 1.234, -3, 42]) {
          const target = getSpinTarget({ currentRotation, segmentCount, winnerIndex, offsetInSegment, extraTurns: 5 })
          expect(getSegmentIndexAtPointer(target, segmentCount)).toBe(winnerIndex)
        }
      }
    }
  })

  it('always spins forward by at least the extra turns', () => {
    const currentRotation = 2
    const target = getSpinTarget({ currentRotation, segmentCount: 5, winnerIndex: 3, offsetInSegment: 0.5, extraTurns: 5 })
    expect(target - currentRotation).toBeGreaterThanOrEqual(5 * FULL_TURN)
    expect(target - currentRotation).toBeLessThan(6 * FULL_TURN)
  })
})

describe('easeOutCubic', () => {
  it('starts at 0, ends at 1 and never goes backwards', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
    let previous = 0
    for (let step = 1; step <= 100; step += 1) {
      const value = easeOutCubic(step / 100)
      expect(value).toBeGreaterThanOrEqual(previous)
      previous = value
    }
  })
})

describe('randomIndex', () => {
  it('stays in range and reaches every index', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i += 1) {
      const index = randomIndex(5)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThan(5)
      seen.add(index)
    }
    expect(seen.size).toBe(5)
  })
})

describe('randomIndex without crypto', () => {
  it('falls back to Math.random', () => {
    const original = globalThis.crypto
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true })
    jest.spyOn(Math, 'random').mockReturnValue(0.99)
    try {
      expect(randomIndex(4)).toBe(3)
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: original, configurable: true })
    }
  })
})
