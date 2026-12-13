import { useState, type FormEvent } from 'react'
import type { AddSectionHandler, WheelSection } from '../types/section'
import { validateSectionName } from '../utils/sections'

/** State and handlers of the "add a section" form. */
export const useAddSectionForm = (sections: WheelSection[], onAdd: AddSectionHandler) => {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const error = validateSectionName(value, sections)
  const showError = touched && value.trim() !== '' && error !== null

  const changeValue = (next: string) => {
    setValue(next)
    setTouched(true)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched(true)
    if (error) return
    onAdd(value)
    setValue('')
    setTouched(false)
  }

  return { value, error, showError, changeValue, submit }
}
