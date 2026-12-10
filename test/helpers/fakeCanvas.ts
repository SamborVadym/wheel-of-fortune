import { jest } from '@jest/globals'

type Noop = () => void

/** Fake 2D context: every character is 10px wide, every drawing call is recorded. */
export const createFakeContext = () => {
  const mocks = {
    measureText: jest.fn<(text: string) => TextMetrics>((text) => ({ width: text.length * 10 }) as TextMetrics),
    fillText: jest.fn<(text: string, x: number, y: number) => void>(),
    setTransform: jest.fn<(a: number, b: number, c: number, d: number, e: number, f: number) => void>(),
    clearRect: jest.fn<(x: number, y: number, width: number, height: number) => void>(),
    arc: jest.fn<Noop>(),
    beginPath: jest.fn<Noop>(),
    moveTo: jest.fn<Noop>(),
    lineTo: jest.fn<Noop>(),
    closePath: jest.fn<Noop>(),
    fill: jest.fn<Noop>(),
    stroke: jest.fn<Noop>(),
    save: jest.fn<Noop>(),
    restore: jest.fn<Noop>(),
    translate: jest.fn<Noop>(),
    rotate: jest.fn<Noop>(),
  }
  return { ctx: mocks as unknown as CanvasRenderingContext2D, mocks }
}
