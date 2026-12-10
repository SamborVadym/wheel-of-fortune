import { useEffect, useState } from 'react'
import type { WheelSection } from '../types'
import { createSection, DEFAULT_SECTIONS } from '../utils/sections'
import { loadSections, saveSections } from '../utils/storage'

/** The wheel's sections, loaded from and saved to localStorage. */
export const useSections = () => {
  const [sections, setSections] = useState<WheelSection[]>(() => loadSections(DEFAULT_SECTIONS))

  useEffect(() => {
    saveSections(sections)
  }, [sections])

  const addSection = (name: string) => {
    setSections((current) => [...current, createSection(name)])
  }

  const removeSection = (id: string) => {
    setSections((current) => current.filter((section) => section.id !== id))
  }

  return { sections, addSection, removeSection }
}
