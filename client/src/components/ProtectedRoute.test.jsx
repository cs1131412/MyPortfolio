// Unit tests for ProtectedRoute: signed-out visitors are sent to Sign In.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute.jsx'
import { useAuth } from '../auth/AuthContext.jsx'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))

function SignInProbe() {
  return <p>Sign In page (return to {useLocation().state?.from})</p>
}

function renderAt(isSignedIn) {
  useAuth.mockReturnValue({ isSignedIn })
  render(
    <MemoryRouter initialEntries={['/messages']}>
      <Routes>
        <Route path="/messages" element={<ProtectedRoute><p>Secret messages</p></ProtectedRoute>} />
        <Route path="/signin" element={<SignInProbe />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('shows the page to a signed-in user', () => {
    renderAt(true)
    expect(screen.getByText('Secret messages')).toBeInTheDocument()
  })

  it('redirects a signed-out visitor to Sign In, remembering where they were going', () => {
    renderAt(false)
    expect(screen.queryByText('Secret messages')).not.toBeInTheDocument()
    expect(screen.getByText('Sign In page (return to /messages)')).toBeInTheDocument()
  })
})
