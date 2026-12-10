import { describe, expect, it } from '@jest/globals'
import { isLegacyDefaultList, loadSections, saveSections } from '../../src/utils/storage'

const STORAGE_KEY = 'wheel-of-fortune.sections'
const named = (...names: string[]) => names.map((name, index) => ({ id: `id-${index}`, name }))

describe('storage', () => {
  it('round-trips sections', () => {
    const sections = named('One', 'Two')
    saveSections(sections)
    expect(loadSections()).toEqual(sections)
  })

  it('returns an empty list on missing or broken data', () => {
    expect(loadSections()).toEqual([])
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadSections()).toEqual([])
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 1 }]))
    expect(loadSections()).toEqual([])
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: '1', name: 'Not an array' }))
    expect(loadSections()).toEqual([])
  })

  it('ignores the old Pizza/Sushi/Burgers defaults saved by earlier versions', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(named('Pizza', 'Sushi', 'Burgers')))
    expect(loadSections()).toEqual([])
  })

  it('keeps lists that only share some of the old default names', () => {
    const sections = named('Pizza', 'Sushi', 'Burgers', 'Tacos')
    saveSections(sections)
    expect(loadSections()).toEqual(sections)
  })

  it('does not throw when storage is unavailable', () => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    try {
      expect(() => saveSections(named('One'))).not.toThrow()
    } finally {
      Storage.prototype.setItem = original
    }
  })
})

describe('isLegacyDefaultList', () => {
  it('matches only the exact old default list', () => {
    expect(isLegacyDefaultList(named('Pizza', 'Sushi', 'Burgers'))).toBe(true)
    expect(isLegacyDefaultList(named('Burgers', 'Sushi', 'Pizza'))).toBe(false)
    expect(isLegacyDefaultList(named('Pizza', 'Sushi'))).toBe(false)
    expect(isLegacyDefaultList(named('pizza', 'sushi', 'burgers'))).toBe(false)
  })
})
