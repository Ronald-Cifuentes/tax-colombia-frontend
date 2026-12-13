import { shortSecret } from './secrets'

describe('shortSecret', () => {
  it('generates a different short secret on every call', () => {
    const first = shortSecret()

    expect(first).toMatch(/^[0-9a-f]{8}$/)
    expect(shortSecret()).not.toBe(first)
  })
})
