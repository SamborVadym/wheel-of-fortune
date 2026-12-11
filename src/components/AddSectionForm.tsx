import type { WheelSection } from '../types'
import { useAddSectionForm } from '../hooks/useAddSectionForm'
import { MAX_NAME_LENGTH } from '../utils/sections'

type AddSectionFormProps = {
  sections: WheelSection[]
  disabled: boolean
  onAdd: (name: string) => void
}

export const AddSectionForm = ({ sections, disabled, onAdd }: AddSectionFormProps) => {
  const { value, error, showError, changeValue, submit } = useAddSectionForm(sections, onAdd)

  return (
    <form className="add-form" onSubmit={submit} noValidate>
      <label htmlFor="new-section" className="visually-hidden">
        New wheel section
      </label>
      <input
        id="new-section"
        type="text"
        value={value}
        maxLength={MAX_NAME_LENGTH + 10}
        onChange={(event) => changeValue(event.target.value)}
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
