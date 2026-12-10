import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, jest } from '@jest/globals'
import { SECTIONS } from '../helpers/fixtures'
import { MAX_NAME_LENGTH } from '../../src/utils/sections'
import { AddSectionForm } from '../../src/components/AddSectionForm'

const setup = (disabled = false) => {
  const onAdd = jest.fn<(name: string) => void>()
  render(<AddSectionForm sections={SECTIONS} disabled={disabled} onAdd={onAdd} />)
  return {
    onAdd,
    input: screen.getByLabelText(/new wheel section/i),
    button: screen.getByRole('button', { name: 'Add' }),
  }
}

describe('AddSectionForm', () => {
  it('adds with the button and clears the field', async () => {
    const { onAdd, input, button } = setup()
    await userEvent.type(input, 'Tacos')
    await userEvent.click(button)
    expect(onAdd).toHaveBeenCalledWith('Tacos')
    expect(input).toHaveValue('')
  })

  it('does not show an error for an empty field', () => {
    const { button } = setup()
    expect(button).toBeDisabled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('explains a too long name', async () => {
    const { input, button } = setup()
    await userEvent.type(input, 'x'.repeat(MAX_NAME_LENGTH + 1))
    expect(button).toBeDisabled()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent(/under 40 characters/i)
  })

  it('does not submit an invalid value with Enter', () => {
    const { onAdd, input } = setup()
    fireEvent.change(input, { target: { value: 'Pizza' } })
    fireEvent.submit(input.closest('form')!)
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('disables the field and button while spinning', () => {
    const { input, button } = setup(true)
    expect(input).toBeDisabled()
    expect(button).toBeDisabled()
  })
})
