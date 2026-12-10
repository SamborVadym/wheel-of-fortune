import type { WheelSection } from '../types'

export const MIN_SECTIONS = 3
export const MAX_SECTIONS = 24
export const MAX_NAME_LENGTH = 40

export const createId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export const createSection = (name: string): WheelSection => ({ id: createId(), name: name.trim() })

/** First visit starts with an empty wheel: the user sets it up on the settings screen. */
export const DEFAULT_SECTIONS: WheelSection[] = []

/** Returns an error message, or null when the name can be added. */
export const validateSectionName = (rawName: string, sections: WheelSection[]): string | null => {
  const name = rawName.trim()
  if (!name) return 'Enter a value.'
  if (name.length > MAX_NAME_LENGTH) return `Keep it under ${MAX_NAME_LENGTH} characters.`
  if (sections.length >= MAX_SECTIONS) return `The wheel holds at most ${MAX_SECTIONS} sections.`
  const lowerName = name.toLowerCase()
  if (sections.some((section) => section.name.toLowerCase() === lowerName)) {
    return 'This value is already on the wheel.'
  }
  return null
}

/** The wheel can be opened and spun only with at least MIN_SECTIONS sections. */
export const hasEnoughSections = (sectionCount: number): boolean => sectionCount >= MIN_SECTIONS

/** Explains why the user cannot continue to the wheel yet, or returns null when they can. */
export const getMinSectionsHint = (sectionCount: number): string | null => {
  const missing = MIN_SECTIONS - sectionCount
  if (missing <= 0) return null
  return `Add ${missing} more ${missing === 1 ? 'section' : 'sections'} to continue (at least ${MIN_SECTIONS} needed).`
}
