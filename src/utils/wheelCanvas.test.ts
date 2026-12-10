import { describe, expect, it, vi } from 'vitest'
import {
  drawWheel,
  getLabelFontSize,
  getSectionColor,
  getWheelLabel,
  prepareCanvas,
  truncateToWidth,
  WHEEL_SIZE,
} from './wheelCanvas'

type Noop = () => void

/** Fake 2D context: every character is 10px wide, every drawing call is recorded. */
const createFakeContext = () => {
  const mocks = {
    measureText: vi.fn<(text: string) => TextMetrics>((text) => ({ width: text.length * 10 }) as TextMetrics),
    fillText: vi.fn<(text: string, x: number, y: number) => void>(),
    setTransform: vi.fn<(a: number, b: number, c: number, d: number, e: number, f: number) => void>(),
    clearRect: vi.fn<(x: number, y: number, width: number, height: number) => void>(),
    arc: vi.fn<Noop>(),
    beginPath: vi.fn<Noop>(),
    moveTo: vi.fn<Noop>(),
    lineTo: vi.fn<Noop>(),
    closePath: vi.fn<Noop>(),
    fill: vi.fn<Noop>(),
    stroke: vi.fn<Noop>(),
    save: vi.fn<Noop>(),
    restore: vi.fn<Noop>(),
    translate: vi.fn<Noop>(),
    rotate: vi.fn<Noop>(),
  }
  return { ctx: mocks as unknown as CanvasRenderingContext2D, mocks }
}

const sections = [
  { id: '1', name: 'Pizza' },
  { id: '2', name: 'Sushi' },
  { id: '3', name: 'Burgers' },
]

describe('truncateToWidth', () => {
  it('keeps text that fits', () => {
    expect(truncateToWidth(createFakeContext().ctx, 'Pizza', 50)).toBe('Pizza')
  })

  it('cuts long text and adds an ellipsis that still fits', () => {
    const result = truncateToWidth(createFakeContext().ctx, 'A very long option', 60)
    expect(result).toBe('A ver…')
    expect(result.length * 10).toBeLessThanOrEqual(60)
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
    expect(getWheelLabel(sections)).toBe('Wheel with 3 sections: Pizza, Sushi, Burgers')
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
})

describe('drawWheel', () => {
  it('draws one segment and one label per section', () => {
    const { ctx, mocks } = createFakeContext()
    drawWheel(ctx, sections, 0)
    expect(mocks.clearRect).toHaveBeenCalledWith(0, 0, WHEEL_SIZE, WHEEL_SIZE)
    expect(mocks.arc).toHaveBeenCalledTimes(sections.length)
    expect(mocks.fillText.mock.calls.map(([text]) => text)).toEqual(['Pizza', 'Sushi', 'Burgers'])
  })
})
