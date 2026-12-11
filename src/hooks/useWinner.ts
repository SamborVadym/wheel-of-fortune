import { useCallback, useState } from 'react'
import type { WheelSection } from '../types'

/** The last spin result. */
export const useWinner = () => {
  const [winner, setWinner] = useState<WheelSection | null>(null)

  const clearWinner = useCallback(() => setWinner(null), [])

  return { winner, setWinner, clearWinner }
}
