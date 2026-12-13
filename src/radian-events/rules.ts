import type { ReceivedDocument } from './types'

const INVOICE_TYPES = new Set([1, 2, 3])

export function acceptsEvents(document: ReceivedDocument): boolean {
  return INVOICE_TYPES.has(document.typeDocumentId)
}

export type EventStatus = 'accepted' | 'rejected' | 'received' | 'acknowledged' | 'pending'

export function eventStatus(document: ReceivedDocument): EventStatus {
  if (document.accepted) return 'accepted'
  if (document.rejected) return 'rejected'
  if (document.goodsReceived) return 'received'
  if (document.acknowledged) return 'acknowledged'
  return 'pending'
}
