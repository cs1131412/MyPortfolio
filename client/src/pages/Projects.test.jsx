// Unit tests for the Projects page: data from the API, and role-based controls.
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Projects from './Projects.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { projectsApi } from '../api/api.js'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))
vi.mock('../api/api.js', () => ({
  projectsApi: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), removeAll: vi.fn() },
}))

const sample = [
  { _id: 'a', title: 'Older Project', completion: '2024-08-31T00:00:00.000Z', description: 'First' },
  { _id: 'b', title: 'Newer Project', completion: '2026-04-30T00:00:00.000Z', description: 'Second' },
]

function renderAs(role) {
  useAuth.mockReturnValue({ token: role ? 't' : null, isAdmin: role === 'admin' })
  render(<Projects />)
}

describe('Projects page', () => {
  beforeEach(() => {
    projectsApi.list.mockResolvedValue(sample)
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  it('loads projects from the API, newest first, with formatted dates', async () => {
    renderAs(null)
    const titles = await screen.findAllByRole('heading', { level: 2 })
    expect(titles.map((h) => h.textContent)).toEqual(['Newer Project', 'Older Project'])
    expect(screen.getByText('Completed Apr 2026')).toBeInTheDocument()
  })

  it('a regular user sees no Add, Edit or Delete buttons', async () => {
    renderAs('user')
    await screen.findByText('Newer Project')
    expect(screen.queryByRole('button', { name: '+ Add Project' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
  })

  it('the admin sees Add, and Edit/Delete on every project', async () => {
    renderAs('admin')
    await screen.findByText('Newer Project')
    expect(screen.getByRole('button', { name: '+ Add Project' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2)
  })

  it('the admin can add a project, which then appears on the page', async () => {
    projectsApi.create.mockResolvedValue({ _id: 'c', title: 'Brand New', description: 'Fresh' })
    renderAs('admin')
    await screen.findByText('Newer Project')
    await userEvent.click(screen.getByRole('button', { name: '+ Add Project' }))
    await userEvent.type(screen.getByLabelText('Title *'), 'Brand New')
    await userEvent.click(screen.getByRole('button', { name: 'Add Project' }))
    expect(projectsApi.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Brand New' }), 't')
    expect(await screen.findByText('Added “Brand New”.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Brand New' })).toBeInTheDocument()
  })

  it('the admin can delete a project after confirming', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    projectsApi.remove.mockResolvedValue({})
    renderAs('admin')
    const card = (await screen.findByText('Older Project')).closest('article')
    await userEvent.click(within(card).getByRole('button', { name: 'Delete' }))
    expect(projectsApi.remove).toHaveBeenCalledWith('a', 't')
    expect(await screen.findByText('Deleted “Older Project”.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Older Project' })).not.toBeInTheDocument()
  })

  it('shows an error if the projects cannot be loaded', async () => {
    projectsApi.list.mockRejectedValue(new Error('Cannot reach the server. Is the API running?'))
    renderAs(null)
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server')
  })
})
