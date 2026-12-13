import { useEffect, useState } from 'react'
import type { WheelSection } from '../types/section'
import { createSection } from '../utils/sections'
import { loadSections, saveSections } from '../utils/storage'

/** The wheel's sections, loaded from and saved to sessionStorage (this tab only). */
export const useSections = () => {
  const [sections, setSections] = useState<WheelSection[]>(loadSections)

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
