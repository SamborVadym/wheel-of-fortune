import { useState, type FormEvent } from 'react'
import type { WheelSection } from '../types'
import { MAX_NAME_LENGTH, validateSectionName } from '../utils/sections'

type AddSectionFormProps = {
  sections: WheelSection[]
  disabled: boolean
  onAdd: (name: string) => void
}

export const AddSectionForm = ({ sections, disabled, onAdd }: AddSectionFormProps) => {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const error = validateSectionName(value, sections)
  const showError = touched && value.trim() !== '' && error !== null

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched(true)
    if (error) return
    onAdd(value)
    setValue('')
    setTouched(false)
  }

  return (
    <form className="add-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="new-section" className="visually-hidden">
        New wheel section
      </label>
      <input
        id="new-section"
        type="text"
        value={value}
        maxLength={MAX_NAME_LENGTH + 10}
        onChange={(event) => {
          setValue(event.target.value)
          setTouched(true)
        }}
        placeholder="Add new value"
        disabled={disabled}
        aria-invalid={showError}
        aria-describedby={showError ? 'new-section-error' : undefined}
      />
      <button type="submit" disabled={disabled || error !== null}>
        Add
      </button>
      {showError && (
        <p id="new-section-error" className="field-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
