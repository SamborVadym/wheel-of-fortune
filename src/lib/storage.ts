import type { WheelSection } from '../types'

const STORAGE_KEY = 'wheel-of-fortune.sections'

const isSection = (value: unknown): value is WheelSection =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as WheelSection).id === 'string' &&
  typeof (value as WheelSection).name === 'string'

export const loadSections = (fallback: WheelSection[]): WheelSection[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.every(isSection) ? parsed : fallback
  } catch {
    return fallback
  }
}

export const saveSections = (sections: WheelSection[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections))
  } catch {
    // Storage can be full or disabled (private mode). The wheel still works without it.
  }
}
