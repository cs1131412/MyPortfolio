// Runs before every test file: adds DOM matchers such as toBeInTheDocument()
// and clears the rendered page and browser storage between tests.
import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})
