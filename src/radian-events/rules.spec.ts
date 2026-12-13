import { acceptsEvents, eventStatus } from './rules'
import type { ReceivedDocument } from './types'

const BASE = {
  typeDocumentId: 1,
  accepted: false,
  rejected: false,
  goodsReceived: false,
  acknowledged: false,
} as ReceivedDocument

describe('RADIAN event rules', () => {
  it('lets the buyer answer invoices only', () => {
    expect(acceptsEvents(BASE)).toBe(true)
    expect(acceptsEvents({ ...BASE, typeDocumentId: 4 })).toBe(false)
  })

  it('derives the current status from the most decisive event', () => {
    expect(eventStatus({ ...BASE, accepted: true, rejected: true })).toBe('accepted')
    expect(eventStatus({ ...BASE, rejected: true, goodsReceived: true })).toBe('rejected')
    expect(eventStatus({ ...BASE, goodsReceived: true, acknowledged: true })).toBe('received')
    expect(eventStatus({ ...BASE, acknowledged: true })).toBe('acknowledged')
    expect(eventStatus(BASE)).toBe('pending')
  })
})
