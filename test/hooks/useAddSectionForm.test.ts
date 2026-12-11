import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, jest } from '@jest/globals'
import type { FormEvent } from 'react'
import { useAddSectionForm } from '../../src/hooks/useAddSectionForm'
import { SECTIONS } from '../helpers/fixtures'

const submitEvent = () => ({ preventDefault: jest.fn() }) as unknown as FormEvent<HTMLFormElement>

describe('useAddSectionForm', () => {
  it('shows no error until the user has typed something invalid', () => {
    const { result } = renderHook(() => useAddSectionForm(SECTIONS, jest.fn()))
    expect(result.current.showError).toBe(false)
    act(() => result.current.changeValue(SECTIONS[0]!.name))
    expect(result.current.showError).toBe(true)
    expect(result.current.error).not.toBeNull()
  })

  it('adds a valid value and resets the form', () => {
    const onAdd = jest.fn()
    const { result } = renderHook(() => useAddSectionForm(SECTIONS, onAdd))
    act(() => result.current.changeValue('Tacos'))
    const event = submitEvent()
    act(() => result.current.submit(event))
    expect(event.preventDefault).toHaveBeenCalled()
    expect(onAdd).toHaveBeenCalledWith('Tacos')
    expect(result.current.value).toBe('')
  })

  it('does not add an invalid value', () => {
    const onAdd = jest.fn()
    const { result } = renderHook(() => useAddSectionForm(SECTIONS, onAdd))
    act(() => result.current.changeValue('   '))
    act(() => result.current.submit(submitEvent()))
    expect(onAdd).not.toHaveBeenCalled()
  })
})
