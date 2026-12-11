// Unit tests for the shared form field and notice components.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormField from './FormField.jsx'
import Notice from './Notice.jsx'

describe('FormField', () => {
  it('connects the label to the input', () => {
    render(<FormField name="email" label="Email" value="" onChange={() => {}} />)
    expect(screen.getByLabelText('Email')).toHaveAttribute('id', 'email')
  })

  it('shows an error linked to the input for screen readers', () => {
    render(<FormField name="email" label="Email" value="" onChange={() => {}} error="Required" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Required')
  })

  it('can render a textarea with a custom id', () => {
    render(<FormField name="message" id="m-1" label="Message" as="textarea" value="hi" onChange={() => {}} />)
    const field = screen.getByLabelText('Message')
    expect(field.tagName).toBe('TEXTAREA')
    expect(field).toHaveAttribute('id', 'm-1')
  })
})

describe('Notice', () => {
  it('renders nothing without a notice', () => {
    const { container } = render(<Notice notice={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('announces errors as alerts and successes as status', () => {
    const { rerender } = render(<Notice notice={{ type: 'error', text: 'Oops' }} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Oops')
    rerender(<Notice notice={{ type: 'success', text: 'Saved' }} />)
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
  })

  it('calls onDismiss when the × button is clicked', async () => {
    const onDismiss = vi.fn()
    render(<Notice notice={{ type: 'success', text: 'Saved' }} onDismiss={onDismiss} />)
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(onDismiss).toHaveBeenCalledOnce()
  })
})
