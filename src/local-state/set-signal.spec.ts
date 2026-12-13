import { testSignal } from '../testing/signals/test-signal'
import { setSignal } from './set-signal'

describe('setSignal', () => {
  it('writes the value and notifies subscribers', () => {
    const busy = testSignal(false)
    const seen: boolean[] = []
    const stop = busy.subscribe(value => {
      seen.push(value)
    })

    setSignal(busy, true)
    stop()

    expect(busy.value).toBe(true)
    expect(seen).toEqual([false, true])
  })
})
