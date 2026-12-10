import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from '@jest/globals'
import { DEFAULT_SECTIONS } from '../../src/utils/sections'
import { useSections } from '../../src/hooks/useSections'
import { SECTIONS } from '../helpers/fixtures'

const STORAGE_KEY = 'wheel-of-fortune.sections'

describe('useSections', () => {
  it('starts empty when nothing is saved', () => {
    const { result } = renderHook(() => useSections())
    expect(result.current.sections).toEqual(DEFAULT_SECTIONS)
    expect(result.current.sections).toHaveLength(0)
  })

  it('loads saved sections', () => {
    const saved = [{ id: 'a', name: 'Saved' }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    const { result } = renderHook(() => useSections())
    expect(result.current.sections).toEqual(saved)
  })

  it('adds a trimmed section and saves it', () => {
    const { result } = renderHook(() => useSections())
    act(() => result.current.addSection('  Ramen '))

    const names = result.current.sections.map((section) => section.name)
    expect(names.at(-1)).toBe('Ramen')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual(result.current.sections)
  })

  it('removes only the section with the given id', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SECTIONS))
    const { result } = renderHook(() => useSections())
    const [first, ...rest] = result.current.sections
    act(() => result.current.removeSection(first!.id))
    expect(result.current.sections).toEqual(rest)
  })

  it('ignores an unknown id', () => {
    const { result } = renderHook(() => useSections())
    const before = result.current.sections
    act(() => result.current.removeSection('missing'))
    expect(result.current.sections).toEqual(before)
  })
})
