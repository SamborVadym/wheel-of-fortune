import type { WheelSection } from '../types'

export const MIN_SECTIONS = 2
export const MAX_SECTIONS = 24
export const MAX_NAME_LENGTH = 40

export const createId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export const createSection = (name: string): WheelSection => ({ id: createId(), name: name.trim() })

export const DEFAULT_SECTIONS: WheelSection[] = ['Pizza', 'Sushi', 'Burgers'].map(createSection)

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

export const canSpin = (sections: WheelSection[]): boolean => sections.length >= MIN_SECTIONS

/** Explains why the wheel cannot spin yet, or returns null when it can. */
export const getSpinHint = (sectionCount: number): string | null => {
  const missing = MIN_SECTIONS - sectionCount
  if (missing <= 0) return null
  return `Add ${missing} more ${missing === 1 ? 'section' : 'sections'} to spin (at least ${MIN_SECTIONS} needed).`
}
