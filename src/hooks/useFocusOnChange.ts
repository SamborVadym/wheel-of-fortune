import { useEffect, useRef } from 'react'

/**
 * Returns a ref and moves keyboard focus to that element whenever `value` changes
 * (not on the first render). Used to put focus on the new screen's heading, because
 * the button that switched screens is gone and focus would otherwise drop to <body>.
 */
export const useFocusOnChange = <T extends HTMLElement>(value: unknown) => {
  const ref = useRef<T>(null)
  const previousValue = useRef(value)

  useEffect(() => {
    if (previousValue.current === value) return
    previousValue.current = value
    ref.current?.focus()
  }, [value])

  return ref
}
