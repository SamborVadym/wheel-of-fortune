import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, jest } from '@jest/globals'
import { SECTIONS } from '../helpers/fixtures'
import { SectionList } from '../../src/components/SectionList'

describe('SectionList', () => {
  it('shows every section and the count', () => {
    render(<SectionList sections={SECTIONS} disabled={false} onRemove={jest.fn()} />)
    expect(screen.getByRole('heading', { name: 'Sections (3)' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('shows an empty state', () => {
    render(<SectionList sections={[]} disabled={false} onRemove={jest.fn()} />)
    expect(screen.getByText(/please set up sections/i)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /sections/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('calls onRemove with the id', async () => {
    const onRemove = jest.fn<(id: string) => void>()
    render(<SectionList sections={SECTIONS} disabled={false} onRemove={onRemove} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove Coffee' }))
    expect(onRemove).toHaveBeenCalledWith('2')
  })

  it('disables removing', async () => {
    const onRemove = jest.fn<(id: string) => void>()
    render(<SectionList sections={SECTIONS} disabled onRemove={onRemove} />)
    const button = screen.getByRole('button', { name: 'Remove Tea' })
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(onRemove).not.toHaveBeenCalled()
  })
})
