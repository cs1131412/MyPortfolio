// Unit tests for the authentication context: sign in/out and the saved session.
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { useEffect } from 'react'
import { act, render, screen } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext.jsx'
import * as api from '../api/api.js'

vi.mock('../api/api.js', () => ({
  signin: vi.fn(),
  signout: vi.fn(),
  signup: vi.fn(),
  setUnauthorizedHandler: vi.fn(),
}))

// A fake JWT whose payload expires `secondsFromNow` from now (the signature isn't checked in the browser).
const fakeToken = (secondsFromNow) =>
  `header.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondsFromNow }))}.signature`

// The latest value useAuth() returned, captured by the probe so tests can call signin() etc.
const captured = { auth: null }
function Probe() {
  const auth = useAuth()
  useEffect(() => {
    captured.auth = auth
  })
  return <p>{auth.isSignedIn ? `${auth.user.name} (${auth.isAdmin ? 'admin' : 'user'})` : 'signed out'}</p>
}
const renderProvider = () => render(<AuthProvider><Probe /></AuthProvider>)

describe('AuthContext', () => {
  beforeEach(() => {
    vi.mocked(api.signout).mockResolvedValue({})
  })

  it('starts signed out when nothing is saved', () => {
    renderProvider()
    expect(screen.getByText('signed out')).toBeInTheDocument()
  })

  it('signin() stores the user and token, and remembers them across reloads', async () => {
    const user = { name: 'Site Admin', role: 'admin' }
    vi.mocked(api.signin).mockResolvedValue({ token: fakeToken(3600), user })
    renderProvider()
    await act(() => captured.auth.signin('admin@example.com', 'pw'))
    expect(screen.getByText('Site Admin (admin)')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('portfolio-auth')).user).toEqual(user)
  })

  it('restores a saved session that has not expired', () => {
    localStorage.setItem('portfolio-auth', JSON.stringify({ token: fakeToken(3600), user: { name: 'Una', role: 'user' } }))
    renderProvider()
    expect(screen.getByText('Una (user)')).toBeInTheDocument()
  })

  it('ignores a saved session whose token has expired', () => {
    localStorage.setItem('portfolio-auth', JSON.stringify({ token: fakeToken(-60), user: { name: 'Una', role: 'user' } }))
    renderProvider()
    expect(screen.getByText('signed out')).toBeInTheDocument()
  })

  it('signup() creates the account and then signs in with it', async () => {
    vi.mocked(api.signup).mockResolvedValue({ message: 'Successfully signed up!' })
    vi.mocked(api.signin).mockResolvedValue({ token: fakeToken(3600), user: { name: 'New', role: 'user' } })
    renderProvider()
    await act(() => captured.auth.signup('New', 'new@example.com', 'secret1'))
    expect(api.signup).toHaveBeenCalledWith('New', 'new@example.com', 'secret1')
    expect(api.signin).toHaveBeenCalledWith('new@example.com', 'secret1')
    expect(screen.getByText('New (user)')).toBeInTheDocument()
  })

  it('signout() clears the session and calls the API', async () => {
    localStorage.setItem('portfolio-auth', JSON.stringify({ token: fakeToken(3600), user: { name: 'Una', role: 'user' } }))
    renderProvider()
    await act(() => captured.auth.signout())
    expect(screen.getByText('signed out')).toBeInTheDocument()
    expect(localStorage.getItem('portfolio-auth')).toBeNull()
    expect(api.signout).toHaveBeenCalledOnce()
  })
})
