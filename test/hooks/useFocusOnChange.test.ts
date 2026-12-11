import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from '@jest/globals'
import { useFocusOnChange } from '../../src/hooks/useFocusOnChange'

const createFocusable = () => {
  const element = document.createElement('h2')
  element.tabIndex = -1
  document.body.append(element)
  return element
}

describe('useFocusOnChange', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('does not move focus on the first render', () => {
    const element = createFocusable()
    const { result, rerender } = renderHook(({ value }) => useFocusOnChange<HTMLElement>(value), {
      initialProps: { value: 'settings' },
    })
    result.current.current = element
    rerender({ value: 'settings' })
    expect(element).not.toHaveFocus()
  })

  it('focuses the element when the value changes', () => {
    const element = createFocusable()
    const { result, rerender } = renderHook(({ value }) => useFocusOnChange<HTMLElement>(value), {
      initialProps: { value: 'settings' },
    })
    result.current.current = element
    rerender({ value: 'wheel' })
    expect(element).toHaveFocus()
  })

  it('does nothing when the ref is not attached', () => {
    const { rerender } = renderHook(({ value }) => useFocusOnChange<HTMLElement>(value), {
      initialProps: { value: 'settings' },
    })
    expect(() => rerender({ value: 'wheel' })).not.toThrow()
  })
})
