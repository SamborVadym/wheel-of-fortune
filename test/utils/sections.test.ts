import { describe, expect, it } from '@jest/globals'
import { createId, createSection, hasEnoughSections, MAX_NAME_LENGTH, MAX_SECTIONS, MIN_SECTIONS, sanitizeSections, validateSectionName } from '../../src/utils/sections'

const makeSections = (count: number) => Array.from({ length: count }, (_, index) => createSection(`Item ${index}`))

describe('validateSectionName', () => {
  it('rejects empty and whitespace-only names', () => {
    expect(validateSectionName('', [])).not.toBeNull()
    expect(validateSectionName('   ', [])).not.toBeNull()
  })

  it('rejects names that are too long', () => {
    expect(validateSectionName('a'.repeat(MAX_NAME_LENGTH + 1), [])).not.toBeNull()
    expect(validateSectionName('a'.repeat(MAX_NAME_LENGTH), [])).toBeNull()
  })

  it('rejects duplicates, ignoring case and spaces', () => {
    expect(validateSectionName('  tea ', [createSection('Tea')])).toMatch(/already/)
  })

  it('rejects new sections once the wheel is full', () => {
    expect(validateSectionName('New', makeSections(MAX_SECTIONS))).toMatch(/at most/)
  })
})

describe('createSection', () => {
  it('trims the name and gives unique ids', () => {
    const first = createSection('  Tea ')
    const second = createSection('Tea')
    expect(first.name).toBe('Tea')
    expect(first.id).not.toBe(second.id)
  })
})

describe('hasEnoughSections', () => {
  it(`needs at least ${MIN_SECTIONS} sections`, () => {
    expect(MIN_SECTIONS).toBe(3)
    expect(hasEnoughSections(MIN_SECTIONS - 1)).toBe(false)
    expect(hasEnoughSections(MIN_SECTIONS)).toBe(true)
  })
})

describe('createId without crypto.randomUUID', () => {
  it('still returns unique ids', () => {
    const original = globalThis.crypto
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true })
    try {
      const ids = new Set(Array.from({ length: 50 }, () => createId()))
      expect(ids.size).toBe(50)
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: original, configurable: true })
    }
  })
})

describe('sanitizeSections', () => {
  it('returns an empty list for anything that is not an array', () => {
    expect(sanitizeSections(null)).toEqual([])
    expect(sanitizeSections({ id: '1', name: 'A' })).toEqual([])
  })

  it('drops malformed, empty and too long entries and trims names', () => {
    const result = sanitizeSections([
      { id: 'a', name: '  One  ' },
      { id: 'b', name: '   ' },
      { id: '', name: 'No id' },
      { id: 'c', name: 'x'.repeat(MAX_NAME_LENGTH + 1) },
      { id: 4, name: 'Bad id' },
      'text',
    ])
    expect(result).toEqual([{ id: 'a', name: 'One' }])
  })

  it('drops repeated ids and repeated names (ignoring case)', () => {
    const result = sanitizeSections([
      { id: 'a', name: 'Pizza' },
      { id: 'a', name: 'Sushi' },
      { id: 'b', name: 'PIZZA' },
      { id: 'c', name: 'Tea' },
    ])
    expect(result).toEqual([
      { id: 'a', name: 'Pizza' },
      { id: 'c', name: 'Tea' },
    ])
  })

  it('keeps at most MAX_SECTIONS entries', () => {
    const many = Array.from({ length: MAX_SECTIONS + 5 }, (_, index) => ({ id: `id-${index}`, name: `Item ${index}` }))
    expect(sanitizeSections(many)).toHaveLength(MAX_SECTIONS)
  })
})
