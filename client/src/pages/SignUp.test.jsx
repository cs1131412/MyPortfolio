// Unit tests for the Sign Up page's validation and submit.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import SignUp from './SignUp.jsx'
import { useAuth } from '../auth/AuthContext.jsx'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))

function renderSignUp(signup = vi.fn()) {
  useAuth.mockReturnValue({ signup })
  render(
    <MemoryRouter initialEntries={['/signup']}>
      <Routes>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>,
  )
  return signup
}

async function fill({ name = 'Una', email = 'una@example.com', password = 'secret1', confirm = 'secret1' } = {}) {
  if (name) await userEvent.type(screen.getByLabelText('Name'), name)
  if (email) await userEvent.type(screen.getByLabelText('Email'), email)
  if (password) await userEvent.type(screen.getByLabelText('Password'), password)
  if (confirm) await userEvent.type(screen.getByLabelText('Confirm password'), confirm)
  await userEvent.click(screen.getByRole('button', { name: 'Sign Up' }))
}

describe('SignUp', () => {
  it('requires a name and email, and a password of 6+ characters', async () => {
    const signup = renderSignUp()
    await fill({ name: '', email: '', password: '123', confirm: '123' })
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Please enter your email.')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 6 characters.')).toBeInTheDocument()
    expect(signup).not.toHaveBeenCalled()
  })

  it('checks that the passwords match', async () => {
    const signup = renderSignUp()
    await fill({ confirm: 'different' })
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(signup).not.toHaveBeenCalled()
  })

  it('signs up with trimmed name/email and goes to Home', async () => {
    const signup = renderSignUp(vi.fn().mockResolvedValue({ name: 'Una' }))
    await fill({ name: '  Una ', email: ' una@example.com ' })
    expect(signup).toHaveBeenCalledWith('Una', 'una@example.com', 'secret1')
    expect(await screen.findByText('Home page')).toBeInTheDocument()
  })

  it('shows the server error, e.g. a duplicate email', async () => {
    renderSignUp(vi.fn().mockRejectedValue(new Error('Email already exists')))
    await fill()
    expect(await screen.findByRole('alert')).toHaveTextContent('Email already exists')
  })
})
