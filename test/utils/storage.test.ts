import { describe, expect, it } from '@jest/globals'
import { loadSections, removeLegacyLocalStorage, saveSections } from '../../src/utils/storage'

const STORAGE_KEY = 'wheel-of-fortune.sections'
const named = (...names: string[]) => names.map((name, index) => ({ id: `id-${index}`, name }))

describe('storage', () => {
  it('round-trips sections through sessionStorage', () => {
    const sections = named('One', 'Two')
    saveSections(sections)
    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual(sections)
    expect(loadSections()).toEqual(sections)
  })

  it('never writes to localStorage', () => {
    saveSections(named('One'))
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('returns an empty list on missing or broken data', () => {
    expect(loadSections()).toEqual([])
    sessionStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadSections()).toEqual([])
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 1 }]))
    expect(loadSections()).toEqual([])
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ id: '1', name: 'Not an array' }))
    expect(loadSections()).toEqual([])
  })

  it('keeps the valid entries when only some of the saved ones are bad', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'a', name: 'One' }, { id: 2 }, null, { id: 'b', name: 'Two' }]))
    expect(loadSections()).toEqual(named('One', 'Two').map((s, i) => ({ id: ['a', 'b'][i]!, name: s.name })))
  })

  it('ignores and removes sections left in localStorage by earlier versions', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(named('Pizza', 'Sushi', 'Burgers')))
    expect(loadSections()).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('does not throw when storage is unavailable', () => {
    const originalSet = Storage.prototype.setItem
    const originalRemove = Storage.prototype.removeItem
    Storage.prototype.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    Storage.prototype.removeItem = () => {
      throw new Error('SecurityError')
    }
    try {
      expect(() => saveSections(named('One'))).not.toThrow()
      expect(() => removeLegacyLocalStorage()).not.toThrow()
    } finally {
      Storage.prototype.setItem = originalSet
      Storage.prototype.removeItem = originalRemove
    }
  })
})
