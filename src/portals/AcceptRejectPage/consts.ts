import type { TranslationKey } from '../texts'

export const DOCUMENT_EVENTS: readonly {
  code: string
  description: TranslationKey
  action: TranslationKey
}[] = [
  { code: '1', description: 'portals.eventReceiptText', action: 'portals.eventReceipt' },
  { code: '3', description: 'portals.eventGoodsText', action: 'portals.eventGoods' },
  { code: '4', description: 'portals.eventAcceptText', action: 'portals.eventAccept' },
]

export const REJECTION_EVENT = '2'

export const REJECTION_REASONS: readonly { id: string; label: TranslationKey }[] = [
  { id: '1', label: 'portals.reasonInconsistent' },
  { id: '2', label: 'portals.reasonNotDelivered' },
  { id: '3', label: 'portals.reasonPartial' },
  { id: '4', label: 'portals.reasonService' },
]

export const REASONS_PER_LINE = 2
