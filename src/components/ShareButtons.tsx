import { useCopyResult } from '../hooks/useCopyResult'
import { buildShareLinks, getShareText } from '../utils/share'

type ShareButtonsProps = {
  result: string
}

const getPageUrl = (): string => `${window.location.origin}${window.location.pathname}`

export const ShareButtons = ({ result }: ShareButtonsProps) => {
  const text = getShareText(result)
  const links = buildShareLinks(text, getPageUrl())
  const { copyState, copy } = useCopyResult(text)

  return (
    <div className="share">
      <button type="button" onClick={copy}>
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
