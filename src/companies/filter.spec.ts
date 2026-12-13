import { matchesFilter } from './filter'
import type { CompanySummary } from './types'

const COMPANY = {
  identificationNumber: '900123456',
  dv: '8',
  userName: 'ORACLE TEST SAS',
  userEmail: 'oracle@example.com',
} as CompanySummary

describe('matchesFilter', () => {
  it('matches the NIT with its check digit', () => {
    expect(matchesFilter(COMPANY, 'nit', '123456-8')).toBe(true)
    expect(matchesFilter(COMPANY, 'nit', '999')).toBe(false)
  })

  it('matches the email ignoring case and surrounding spaces', () => {
    expect(matchesFilter(COMPANY, 'email', '  ORACLE@ ')).toBe(true)
  })

  it('matches the user name', () => {
    expect(matchesFilter(COMPANY, 'name', 'test')).toBe(true)
  })

  it('matches everything when the search is empty', () => {
    expect(matchesFilter(COMPANY, 'name', '')).toBe(true)
  })
})
