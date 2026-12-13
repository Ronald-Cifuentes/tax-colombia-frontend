import { pageSlots } from './functions'

describe('pageSlots', () => {
  it('lists every page of a short result', () => {
    expect(pageSlots(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('shows the leading window near the start', () => {
    expect(pageSlots(3, 30)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 'trailing-gap', 29, 30])
  })

  it('shows the trailing window near the end', () => {
    expect(pageSlots(28, 30)).toEqual([1, 2, 'leading-gap', 23, 24, 25, 26, 27, 28, 29, 30])
  })

  it('shows a window around the current page in the middle', () => {
    expect(pageSlots(15, 30)).toEqual([
      1,
      2,
      'leading-gap',
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      'trailing-gap',
      29,
      30,
    ])
  })
})
