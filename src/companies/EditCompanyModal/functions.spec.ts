import { formatExpiry, toOptions } from './functions'

describe('toOptions', () => {
  it('turns catalog entries into select options', () => {
    expect(toOptions([{ id: 6, name: 'NIT' }])).toEqual([{ value: 6, label: 'NIT' }])
  })

  it('offers nothing while the catalog is missing', () => {
    expect(toOptions(undefined)).toEqual([])
  })
})

describe('formatExpiry', () => {
  it('formats an ISO date the Colombian way', () => {
    expect(formatExpiry('2027-03-09T00:00:00Z')).toBe('09/03/2027')
  })
})
