import { politeRegion } from './live-region'

describe('politeRegion', () => {
  it('matches only elements that announce changes politely', () => {
    const region = document.createElement('div')
    region.setAttribute('aria-live', 'polite')

    expect(politeRegion('', region)).toBe(true)
    expect(politeRegion('', document.createElement('div'))).toBe(false)
    expect(politeRegion('', null)).toBe(false)
  })
})
