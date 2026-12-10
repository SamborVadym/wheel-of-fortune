import { useEffect, useState } from 'react'
import { buildShareLinks, getShareText } from '../utils/share'

type CopyState = 'idle' | 'copied' | 'failed'

type ShareButtonsProps = {
  result: string
}

const getPageUrl = (): string => `${window.location.origin}${window.location.pathname}`

export const ShareButtons = ({ result }: ShareButtonsProps) => {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const text = getShareText(result)
  const links = buildShareLinks(text, getPageUrl())

  useEffect(() => {
    if (copyState === 'idle') return
    const timer = setTimeout(() => setCopyState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  const copyResult = async () => {
    try {
      // navigator.clipboard is missing on plain-http pages, so the call can throw.
      await navigator.clipboard.writeText(text)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div className="share">
      <button type="button" onClick={copyResult}>
        {copyState === 'copied' ? 'Copied!' : copyState === 'failed' ? 'Copy failed' : 'Copy result'}
      </button>
      {links.map((link) => (
        <a key={link.label} className="share-link" href={link.href} target="_blank" rel="noopener noreferrer">
          Share on {link.label}
        </a>
      ))}
    </div>
  )
}
