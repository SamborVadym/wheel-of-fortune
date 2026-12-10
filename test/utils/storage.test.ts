import { describe, expect, it } from '@jest/globals'
import { loadSections, saveSections } from '../../src/utils/storage'

const fallback = [{ id: 'f', name: 'Fallback' }]

describe('storage', () => {
  it('round-trips sections', () => {
    const sections = [{ id: '1', name: 'One' }, { id: '2', name: 'Two' }]
    saveSections(sections)
    expect(loadSections(fallback)).toEqual(sections)
  })

  it('falls back on missing or broken data', () => {
    expect(loadSections(fallback)).toBe(fallback)
    localStorage.setItem('wheel-of-fortune.sections', '{not json')
    expect(loadSections(fallback)).toBe(fallback)
    localStorage.setItem('wheel-of-fortune.sections', JSON.stringify([{ id: 1 }]))
    expect(loadSections(fallback)).toBe(fallback)
  })
})
