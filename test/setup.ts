import '@testing-library/jest-dom/jest-globals'
import { cleanup } from '@testing-library/react'
import { afterEach, jest } from '@jest/globals'

// jsdom has no canvas; the Wheel component skips drawing when there is no 2D context.
HTMLCanvasElement.prototype.getContext = jest.fn<() => null>(() => null) as unknown as HTMLCanvasElement['getContext']

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
})
