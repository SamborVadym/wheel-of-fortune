import type { WheelSection } from '../types/section'
import { sanitizeSections } from './sections'

const STORAGE_KEY = 'wheel-of-fortune.sections'

/** Earlier versions kept sections in localStorage. Remove that copy so nothing lingers on the device. */
export const removeLegacyLocalStorage = (): void => {
  try {
    // oxlint-disable-next-line no-restricted-globals -- the only allowed use: deleting the copy old versions left behind
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be disabled; there is nothing to clean up then.
  }
}

/** Sections saved in this browser tab (sessionStorage), or an empty list. */
export const loadSections = (): WheelSection[] => {
  removeLegacyLocalStorage()
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return sanitizeSections(JSON.parse(raw))
  } catch {
    return []
  }
}

/** Saves sections for this tab only; they are gone when the tab is closed. */
export const saveSections = (sections: WheelSection[]): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sections))
  } catch {
    // Storage can be full or disabled (private mode). The wheel still works without it.
  }
}
