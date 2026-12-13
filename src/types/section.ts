export type WheelSection = {
  id: string
  name: string
}

/** The last spin result, or null before the first spin and after the list changes. */
export type Winner = WheelSection | null

export type AddSectionHandler = (name: string) => void

export type RemoveSectionHandler = (id: string) => void
