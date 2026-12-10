import { describe, expect, it } from '@jest/globals'
import { buildShareLinks } from '../../src/utils/share'

describe('buildShareLinks', () => {
  it('encodes text so special characters cannot inject parameters', () => {
    const text = 'Fish & chips #1?x=y'
    const links = buildShareLinks(text, 'https://wheel.example/app')
    const xLink = new URL(links.find((link) => link.label === 'X')!.href)

    expect(xLink.searchParams.get('text')).toBe(text)
    expect(xLink.searchParams.get('url')).toBe('https://wheel.example/app')
    expect(xLink.searchParams.has('x')).toBe(false)
    expect(xLink.hash).toBe('')
  })

  it('uses the given page url instead of a placeholder', () => {
    const links = buildShareLinks('hi', 'https://wheel.example/')
    for (const link of links) {
      expect(link.href).not.toContain('example.com')
      expect(link.href).toContain(encodeURIComponent('https://wheel.example/'))
    }
  })
})
