// Unit tests for the contact form: validation, the API call, and the redirect.
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import ContactForm from './ContactForm.jsx'
import { contactsApi } from '../api/api.js'

vi.mock('../api/api.js', () => ({ contactsApi: { create: vi.fn() } }))

// Stand-in Home page that shows the state ContactForm passes when it redirects.
function HomeProbe() {
  const location = useLocation()
  return <p>Home: thanks {location.state?.contactSubmission?.firstName}</p>
}

const renderForm = () =>
  render(
    <MemoryRouter initialEntries={['/contact']}>
      <Routes>
        <Route path="/contact" element={<ContactForm />} />
        <Route path="/" element={<HomeProbe />} />
      </Routes>
    </MemoryRouter>,
  )

async function fillRequired() {
  await userEvent.type(screen.getByLabelText('First name *'), 'Jane')
  await userEvent.type(screen.getByLabelText('Last name *'), 'Doe')
  await userEvent.type(screen.getByLabelText('Email address *'), 'jane@example.com')
  await userEvent.type(screen.getByLabelText('Message *'), 'Hello!')
}

describe('ContactForm', () => {
  // Braces matter: a function *returned* from beforeEach is run by Vitest as cleanup
  // after each test, and mockReset() returns the mock itself.
  beforeEach(() => {
    contactsApi.create.mockReset()
  })

  it('shows an error for each required field and sends nothing', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Send Message' }))
    expect(screen.getByText('Please enter your first name.')).toBeInTheDocument()
    expect(screen.getByText('Please enter your last name.')).toBeInTheDocument()
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument()
    expect(screen.getByText('Please enter a message.')).toBeInTheDocument()
    expect(contactsApi.create).not.toHaveBeenCalled()
  })

  it('rejects an invalid email and phone number', async () => {
    renderForm()
    await fillRequired()
    await userEvent.clear(screen.getByLabelText('Email address *'))
    await userEvent.type(screen.getByLabelText('Email address *'), 'jane@')
    await userEvent.type(screen.getByLabelText('Contact number'), 'abc')
    await userEvent.click(screen.getByRole('button', { name: 'Send Message' }))
    expect(screen.getByText(/valid email address/)).toBeInTheDocument()
    expect(screen.getByText(/valid phone number/)).toBeInTheDocument()
    expect(contactsApi.create).not.toHaveBeenCalled()
  })

  it('sends the message with the API field names, then redirects Home', async () => {
    contactsApi.create.mockResolvedValue({ _id: '1' })
    renderForm()
    await fillRequired()
    await userEvent.click(screen.getByRole('button', { name: 'Send Message' }))
    expect(contactsApi.create).toHaveBeenCalledWith({
      firstname: 'Jane',
      lastname: 'Doe',
      email: 'jane@example.com',
      contactNumber: '',
      message: 'Hello!',
    })
    expect(await screen.findByText('Home: thanks Jane')).toBeInTheDocument()
  })

  it('stays on the page and shows the error if the server rejects it', async () => {
    contactsApi.create.mockRejectedValue(new Error('Cannot reach the server.'))
    renderForm()
    await fillRequired()
    await userEvent.click(screen.getByRole('button', { name: 'Send Message' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be sent: Cannot reach the server.')
    expect(screen.getByRole('button', { name: 'Send Message' })).toBeEnabled()
  })
})
