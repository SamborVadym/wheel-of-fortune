import type { WheelSection } from '../types'

const STORAGE_KEY = 'wheel-of-fortune.sections'

/** Older versions pre-filled the wheel with these. They are not the user's own data. */
const LEGACY_DEFAULT_NAMES = ['Pizza', 'Sushi', 'Burgers']

const isSection = (value: unknown): value is WheelSection =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as WheelSection).id === 'string' &&
  typeof (value as WheelSection).name === 'string'

export const isLegacyDefaultList = (sections: WheelSection[]): boolean =>
  sections.length === LEGACY_DEFAULT_NAMES.length &&
  sections.every((section, index) => section.name === LEGACY_DEFAULT_NAMES[index])

/** Saved sections, or an empty list when nothing valid is saved. Old default lists are ignored. */
export const loadSections = (): WheelSection[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isSection)) return []
    return isLegacyDefaultList(parsed) ? [] : parsed
  } catch {
    return []
  }
}

export const saveSections = (sections: WheelSection[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections))
  } catch {
    // Storage can be full or disabled (private mode). The wheel still works without it.
  }
}
