import { useCallback, useState } from 'react'
import type { WheelSection } from '../types'

/** The last spin result. It is cleared when that section is removed from the wheel. */
export const useWinner = () => {
  const [winner, setWinner] = useState<WheelSection | null>(null)

  const clearWinner = useCallback(() => setWinner(null), [])

  const clearWinnerIfRemoved = useCallback((removedId: string) => {
    setWinner((current) => (current?.id === removedId ? null : current))
  }, [])

  return { winner, setWinner, clearWinner, clearWinnerIfRemoved }
}
