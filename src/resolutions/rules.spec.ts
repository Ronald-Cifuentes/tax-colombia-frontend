import { isSimpleResolution } from './rules'

describe('isSimpleResolution', () => {
  it('recognises the note document codes that need only prefix and ranges', () => {
    expect(isSimpleResolution('91')).toBe(true)
    expect(isSimpleResolution('94')).toBe(true)
    expect(isSimpleResolution('01')).toBe(false)
    expect(isSimpleResolution(undefined)).toBe(false)
  })
})
