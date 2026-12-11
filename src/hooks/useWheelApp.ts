import { hasEnoughSections } from '../utils/sections'
import { useFocusOnChange } from './useFocusOnChange'
import { useScreen } from './useScreen'
import { useSections } from './useSections'
import { useSpin } from './useSpin'
import { useWinner } from './useWinner'

/** All state and handlers of the app, so App only renders. */
export const useWheelApp = () => {
  const { sections, addSection, removeSection } = useSections()
  const { winner, setWinner, clearWinner } = useWinner()
  const { rotation, spinning, spin } = useSpin(setWinner)
  const enoughSections = hasEnoughSections(sections.length)
  const { screen, openWheel, openSettings } = useScreen(enoughSections)
  const headingRef = useFocusOnChange<HTMLHeadingElement>(screen)

  // Any change to the list moves the segments under the pointer, so the old result
  // would no longer match what the wheel shows. Clear it on every add and remove.
  const handleAdd = (name: string) => {
    addSection(name)
    clearWinner()
  }

  const handleRemove = (id: string) => {
    removeSection(id)
    clearWinner()
  }

  const handleSpin = () => {
    // The spin button stays focusable while spinning (aria-disabled), so clicks then are ignored here.
    if (spinning) return
    clearWinner()
    spin(sections)
  }

  return {
    screen,
    headingRef,
    sections,
    enoughSections,
    rotation,
    spinning,
    winner,
    handleAdd,
    handleRemove,
    handleSpin,
    openWheel,
    openSettings,
  }
}
