// Unit tests for the date helpers used on the Projects and Education pages.
import { describe, expect, it } from 'vitest'
import { byCompletionDesc, formatMonthYear } from './format.js'

describe('formatMonthYear', () => {
  it('formats an ISO date as "Mon YYYY"', () => {
    expect(formatMonthYear('2024-08-31T00:00:00.000Z')).toBe('Aug 2024')
  })

  it('uses UTC, so the first of the month never shows as the previous month', () => {
    expect(formatMonthYear('2026-11-01T00:00:00.000Z')).toBe('Nov 2026')
  })

  it('returns an empty string for an invalid date', () => {
    expect(formatMonthYear('not a date')).toBe('')
  })
})

describe('byCompletionDesc', () => {
  it('sorts newest first and puts entries without a date last', () => {
    const items = [
      { title: 'old', completion: '2020-01-01' },
      { title: 'none' },
      { title: 'new', completion: '2028-04-30' },
    ]
    expect(byCompletionDesc(items).map((i) => i.title)).toEqual(['new', 'old', 'none'])
  })

  it('does not modify the original array', () => {
    const items = [{ completion: '2020-01-01' }, { completion: '2028-01-01' }]
    byCompletionDesc(items)
    expect(items[0].completion).toBe('2020-01-01')
  })
})
