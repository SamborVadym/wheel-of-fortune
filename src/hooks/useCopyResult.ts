import { useEffect, useState } from 'react'

export type CopyState = 'idle' | 'copied' | 'failed'

const FEEDBACK_MS = 2000

/** Copies `text` to the clipboard and reports 'copied' or 'failed' for a moment. */
export const useCopyResult = (text: string) => {
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    if (copyState === 'idle') return
    const timer = setTimeout(() => setCopyState('idle'), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copyState])

  const copy = async () => {
    try {
      // navigator.clipboard is missing on plain-http pages, so the call can throw.
      await navigator.clipboard.writeText(text)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return { copyState, copy }
}
