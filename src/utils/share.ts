export type ShareLink = {
  label: string
  href: string
}

const withParams = (base: string, params: Record<string, string>): string =>
  `${base}?${new URLSearchParams(params).toString()}`

/** Share links with every value URL-encoded, so text like "A & B #1" cannot break them. */
export const buildShareLinks = (text: string, pageUrl: string): ShareLink[] => [
  {
    label: 'Facebook',
    href: withParams('https://www.facebook.com/sharer/sharer.php', { u: pageUrl }),
  },
  {
    label: 'X',
    href: withParams('https://x.com/intent/post', { text, url: pageUrl }),
  },
  {
    label: 'LinkedIn',
    href: withParams('https://www.linkedin.com/sharing/share-offsite/', { url: pageUrl }),
  },
  {
    label: 'Reddit',
    href: withParams('https://www.reddit.com/submit', { title: text, url: pageUrl }),
  },
]

export const getShareText = (result: string): string => `The wheel of fortune picked: ${result}`
