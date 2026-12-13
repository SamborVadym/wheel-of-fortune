import { useCallback, useState } from 'react'
import type { Winner } from '../types/section'

/** The last spin result. */
export const useWinner = () => {
  const [winner, setWinner] = useState<Winner>(null)

  const clearWinner = useCallback(() => setWinner(null), [])

  return { winner, setWinner, clearWinner }
}
