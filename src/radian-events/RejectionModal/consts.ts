import type { TranslationKey } from '../texts'

export const REJECTION_REASONS: readonly { id: string; label: TranslationKey }[] = [
  { id: '1', label: 'events.reasonInconsistent' },
  { id: '2', label: 'events.reasonNotDelivered' },
  { id: '3', label: 'events.reasonPartiallyDelivered' },
  { id: '4', label: 'events.reasonServiceNotProvided' },
]
