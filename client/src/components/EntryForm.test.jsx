// Unit tests for the add/edit form used for projects and qualifications.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EntryForm from './EntryForm.jsx'

describe('EntryForm', () => {
  it('in add mode, shows "Add Project" and pre-fills the owner from the profile', () => {
    render(<EntryForm kind="Project" onSave={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.getByRole('heading', { name: 'Add Project' })).toBeInTheDocument()
    expect(screen.getByLabelText('First name')).toHaveValue('Colby')
    expect(screen.getByLabelText('Email')).toHaveValue('csmit253@my.centennialcollege.ca')
  })

  it('requires a title and does not save without one', async () => {
    const onSave = vi.fn()
    render(<EntryForm kind="Project" onSave={onSave} onCancel={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Add Project' }))
    expect(screen.getByText('Please enter a title.')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('rejects an invalid email address', async () => {
    const onSave = vi.fn()
    render(<EntryForm kind="Qualification" onSave={onSave} onCancel={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Title *'), 'Diploma')
    await userEvent.clear(screen.getByLabelText('Email'))
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Add Qualification' }))
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves trimmed values and sends an empty date as null', async () => {
    const onSave = vi.fn().mockResolvedValue()
    render(<EntryForm kind="Project" onSave={onSave} onCancel={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Title *'), '  My Project  ')
    await userEvent.type(screen.getByLabelText('Description'), 'Built with React')
    await userEvent.click(screen.getByRole('button', { name: 'Add Project' }))
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'My Project', description: 'Built with React', completion: null }),
    )
  })

  it('in edit mode, loads the entry and converts its date for the date input', () => {
    const entry = { _id: '1', title: 'Old title', completion: '2024-08-31T00:00:00.000Z', description: 'd' }
    render(<EntryForm kind="Project" entry={entry} onSave={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.getByRole('heading', { name: 'Edit Project' })).toBeInTheDocument()
    expect(screen.getByLabelText('Title *')).toHaveValue('Old title')
    expect(screen.getByLabelText('Completion date')).toHaveValue('2024-08-31')
  })

  it('shows the server error if saving fails', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('Admin access required'))
    render(<EntryForm kind="Project" onSave={onSave} onCancel={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Title *'), 'X')
    await userEvent.click(screen.getByRole('button', { name: 'Add Project' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Admin access required')
  })

  it('calls onCancel when Cancel is clicked', async () => {
    const onCancel = vi.fn()
    render(<EntryForm kind="Project" onSave={vi.fn()} onCancel={onCancel} />)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })
})
