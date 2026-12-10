import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { createFakeContext } from '../helpers/fakeCanvas'
import { SECTIONS } from '../helpers/fixtures'
import { WHEEL_SIZE } from '../../src/utils/wheelCanvas'
import { Wheel } from '../../src/components/Wheel'

const mockContext = () => {
  const fake = createFakeContext()
  jest
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(fake.ctx as unknown as ReturnType<HTMLCanvasElement['getContext']>)
  return fake.mocks
}

describe('Wheel', () => {
  afterEach(() => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true })
  })

  it('describes the sections for screen readers', () => {
    render(<Wheel sections={SECTIONS} rotation={0} />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Wheel with 3 sections: Pizza, Sushi, Burgers')
  })

  it('draws every section label', () => {
    const mocks = mockContext()
    render(<Wheel sections={SECTIONS} rotation={0} />)
    expect(mocks.fillText.mock.calls.map(([text]) => text)).toEqual(['Pizza', 'Sushi', 'Burgers'])
  })

  it('redraws when the rotation changes', () => {
    const mocks = mockContext()
    const { rerender } = render(<Wheel sections={SECTIONS} rotation={0} />)
    const drawsAfterFirstRender = mocks.clearRect.mock.calls.length
    rerender(<Wheel sections={SECTIONS} rotation={1} />)
    expect(mocks.clearRect.mock.calls.length).toBe(drawsAfterFirstRender + 1)
  })

  it('uses the device pixel ratio for a sharp canvas', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true })
    const mocks = mockContext()
    render(<Wheel sections={SECTIONS} rotation={0} />)
    expect(screen.getByRole('img')).toHaveAttribute('width', String(WHEEL_SIZE * 2))
    expect(mocks.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0)
  })

  it('renders without crashing when canvas is not supported', () => {
    render(<Wheel sections={SECTIONS} rotation={0} />)
    expect(screen.getByRole('img')).toBeInTheDocument()
  })
})
