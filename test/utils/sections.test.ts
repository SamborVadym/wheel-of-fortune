import { describe, expect, it } from '@jest/globals'
import { createId, createSection, getMinSectionsHint, hasEnoughSections, MAX_NAME_LENGTH, MAX_SECTIONS, MIN_SECTIONS, validateSectionName } from '../../src/utils/sections'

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

describe('getMinSectionsHint', () => {
  it('stays quiet for an empty list', () => {
    expect(getMinSectionsHint(0)).toBeNull()
  })

  it('says how many sections are missing', () => {
    expect(getMinSectionsHint(1)).toMatch(/add 2 more sections to continue/i)
    expect(getMinSectionsHint(2)).toMatch(/add 1 more section to continue/i)
    expect(getMinSectionsHint(MIN_SECTIONS)).toBeNull()
    expect(getMinSectionsHint(10)).toBeNull()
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
