import { describe, expect, it } from '@jest/globals'
import { createFakeContext } from '../helpers/fakeCanvas'
import {
  drawWheel,
  getLabelFontSize,
  getSectionColor,
  getWheelLabel,
  prepareCanvas,
  splitGraphemes,
  truncateToWidth,
  WHEEL_SIZE,
} from '../../src/utils/wheelCanvas'

const sections = [
  { id: '1', name: 'Tea' },
  { id: '2', name: 'Coffee' },
  { id: '3', name: 'Juice' },
]

describe('truncateToWidth', () => {
  it('keeps text that fits', () => {
    expect(truncateToWidth(createFakeContext().ctx, 'Tea', 50)).toBe('Tea')
  })

  it('cuts long text and adds an ellipsis that still fits', () => {
    const result = truncateToWidth(createFakeContext().ctx, 'A very long option', 60)
    expect(result).toBe('A ver…')
    expect(result.length * 10).toBeLessThanOrEqual(60)
  })

  it('never cuts an emoji in half', () => {
    // The fake context measures 10px per UTF-16 unit; '🎉' is 2 units, so 40px holds 'ab🎉' but not 'ab🎉…' (50px).
    const result = truncateToWidth(createFakeContext().ctx, 'ab🎉🎉🎉', 40)
    expect(result).toBe('ab…')
  })
})

describe('splitGraphemes', () => {
  it('keeps emoji with skin tones and flags as one character', () => {
    expect(splitGraphemes('a👍🏽🇺🇦')).toEqual(['a', '👍🏽', '🇺🇦'])
  })
})

describe('getSectionColor', () => {
  it('gives every section its own hue', () => {
    const colors = Array.from({ length: 6 }, (_, index) => getSectionColor(index, 6))
    expect(new Set(colors).size).toBe(6)
  })
})

describe('getLabelFontSize', () => {
  it('shrinks labels on crowded wheels', () => {
    expect(getLabelFontSize(3)).toBeGreaterThan(getLabelFontSize(20))
  })
})

describe('getWheelLabel', () => {
  it('lists the sections for screen readers', () => {
    expect(getWheelLabel(sections)).toBe('Wheel with 3 sections: Tea, Coffee, Juice')
  })
})

describe('prepareCanvas', () => {
  it('scales the buffer to the pixel ratio', () => {
    const canvas = document.createElement('canvas')
    const { ctx, mocks } = createFakeContext()
    prepareCanvas(canvas, ctx, 2)
    expect(canvas.width).toBe(WHEEL_SIZE * 2)
    expect(canvas.height).toBe(WHEEL_SIZE * 2)
    expect(mocks.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0)
  })

  it('rounds the buffer for a fractional pixel ratio and does not resize it again', () => {
    const canvas = document.createElement('canvas')
    const { ctx, mocks } = createFakeContext()
    prepareCanvas(canvas, ctx, 1.1)
    expect(canvas.width).toBe(440)
    expect(canvas.height).toBe(440)
    expect(mocks.setTransform).toHaveBeenLastCalledWith(1.1, 0, 0, 1.1, 0, 0)

    // Setting width or height clears the canvas, so a second call must leave both alone.
    canvas.height = 7
    prepareCanvas(canvas, ctx, 1.1)
    expect(canvas.height).toBe(7)
  })

  it('scales by the real buffer size when the ratio does not give whole pixels', () => {
    const canvas = document.createElement('canvas')
    const { ctx, mocks } = createFakeContext()
    prepareCanvas(canvas, ctx, 1.3333)
    expect(canvas.width).toBe(533)
    expect(mocks.setTransform).toHaveBeenLastCalledWith(533 / WHEEL_SIZE, 0, 0, 533 / WHEEL_SIZE, 0, 0)
  })
})

describe('drawWheel', () => {
  it('draws one segment and one label per section', () => {
    const { ctx, mocks } = createFakeContext()
    drawWheel(ctx, sections, 0)
    expect(mocks.clearRect).toHaveBeenCalledWith(0, 0, WHEEL_SIZE, WHEEL_SIZE)
    expect(mocks.arc).toHaveBeenCalledTimes(sections.length)
    expect(mocks.fillText.mock.calls.map(([text]) => text)).toEqual(['Tea', 'Coffee', 'Juice'])
  })
})
