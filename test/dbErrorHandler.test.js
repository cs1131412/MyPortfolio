// Unit tests for the backend helper that turns database errors into readable messages.
// Uses Node's built-in test runner: `node --test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import errorHandler from '../server/helpers/dbErrorHandler.js'

test('duplicate key error names the field', () => {
  const err = { code: 11000, keyValue: { email: 'a@b.com' } }
  assert.equal(errorHandler.getErrorMessage(err), 'Email already exists')
})

test('duplicate key error without details falls back to a generic message', () => {
  assert.equal(errorHandler.getErrorMessage({ code: 11001 }), 'Unique field already exists')
})

test('validation errors list every invalid field', () => {
  const err = { errors: { title: { message: 'Title is required' }, email: { message: 'Please fill a valid email address' } } }
  assert.equal(errorHandler.getErrorMessage(err), 'Title is required Please fill a valid email address')
})

test('other database error codes give a generic message', () => {
  assert.equal(errorHandler.getErrorMessage({ code: 42 }), 'Something went wrong')
})

test('plain errors keep their own message', () => {
  assert.equal(errorHandler.getErrorMessage(new Error('Boom')), 'Boom')
})
