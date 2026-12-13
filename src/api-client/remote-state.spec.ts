import { readyData } from './remote-state'

describe('readyData', () => {
  it('exposes the data only once it is ready', () => {
    expect(readyData({ status: 'ready', data: 1 })).toBe(1)
    expect(readyData({ status: 'loading' })).toBeNull()
    expect(readyData({ status: 'failed', error: new Error('x') })).toBeNull()
  })
})
