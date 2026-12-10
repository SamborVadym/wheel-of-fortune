import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom has no canvas; the Wheel component skips drawing when there is no 2D context.
HTMLCanvasElement.prototype.getContext = vi.fn<() => null>(() => null) as unknown as HTMLCanvasElement['getContext']

afterEach(() => {
  cleanup()
  localStorage.clear()
})
