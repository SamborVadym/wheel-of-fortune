import type { WheelSection } from '../types/section'

export const MIN_SECTIONS = 3
export const MAX_SECTIONS = 24
export const MAX_NAME_LENGTH = 40

export const createId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export const createSection = (name: string): WheelSection => ({ id: createId(), name: name.trim() })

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


const isStoredSection = (value: unknown): value is WheelSection =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as WheelSection).id === 'string' &&
  typeof (value as WheelSection).name === 'string'

/**
 * Turns saved data into a list the app can trust. Data in storage can be edited or come from an
 * older version, so keep only entries that pass the same rules as the form: a non-empty name within
 * the length limit, no repeated id or name, and at most MAX_SECTIONS entries.
 */
export const sanitizeSections = (raw: unknown): WheelSection[] => {
  if (!Array.isArray(raw)) return []
  const ids = new Set<string>()
  const names = new Set<string>()
  const result: WheelSection[] = []
  for (const item of raw) {
    if (result.length >= MAX_SECTIONS) break
    if (!isStoredSection(item)) continue
    const name = item.name.trim()
    const lowerName = name.toLowerCase()
    if (!name || name.length > MAX_NAME_LENGTH || !item.id) continue
    if (ids.has(item.id) || names.has(lowerName)) continue
    ids.add(item.id)
    names.add(lowerName)
    result.push({ id: item.id, name })
  }
  return result
}
