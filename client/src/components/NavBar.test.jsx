// Unit tests for the header: what each kind of visitor sees.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import NavBar from './NavBar.jsx'
import { useAuth } from '../auth/AuthContext.jsx'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))

const signedOut = { user: null, isSignedIn: false, isAdmin: false, signout: vi.fn() }
const asUser = { user: { name: 'Una User', role: 'user' }, isSignedIn: true, isAdmin: false, signout: vi.fn() }
const asAdmin = { user: { name: 'Site Admin', role: 'admin' }, isSignedIn: true, isAdmin: true, signout: vi.fn() }

const renderNav = (auth) => {
  useAuth.mockReturnValue(auth)
  return render(
    <MemoryRouter>
      <NavBar />
    </MemoryRouter>,
  )
}

describe('NavBar', () => {
  it('signed out: shows Sign In and Sign Up, and no Messages link', () => {
    renderNav(signedOut)
    expect(screen.getByRole('link', { name: 'Sign In' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign Up' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Messages' })).not.toBeInTheDocument()
  })

  it('always links to the six portfolio pages', () => {
    renderNav(signedOut)
    for (const page of ['Home', 'About', 'Projects', 'Education', 'Services', 'Contact']) {
      expect(screen.getByRole('link', { name: page })).toBeInTheDocument()
    }
  })

  it('signed in as a user: shows the name, a "User" badge, Messages and Sign Out', () => {
    renderNav(asUser)
    expect(screen.getByText('Una User')).toBeInTheDocument()
    expect(screen.getByText('User')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Messages' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign Out' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign In' })).not.toBeInTheDocument()
  })

  it('signed in as the admin: shows an "Admin" badge', () => {
    renderNav(asAdmin)
    expect(screen.getByText('Admin')).toHaveClass('role-badge', 'admin')
  })

  it('Sign Out calls signout()', async () => {
    renderNav(asUser)
    await userEvent.click(screen.getByRole('button', { name: 'Sign Out' }))
    expect(asUser.signout).toHaveBeenCalledOnce()
  })
})
