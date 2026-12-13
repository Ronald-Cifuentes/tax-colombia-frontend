import { testSignal } from './test-signal'

describe('testSignal', () => {
  it('creates an independent signal for component props', () => {
    const busy = testSignal(false)

    busy.value = true

    expect(busy.value).toBe(true)
  })
})
