import { nameInitials } from './initials'

describe('nameInitials', () => {
  it('takes the first letter of the first two names', () => {
    expect(nameInitials('oracle test sas')).toBe('OT')
  })

  it('takes the first two letters of a single name', () => {
    expect(nameInitials(' Admin ')).toBe('AD')
  })
})
