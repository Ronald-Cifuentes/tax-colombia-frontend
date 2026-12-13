import type { ReceivedDocument } from '../types'

export interface RejectionModalProps {
  document: ReceivedDocument
  onSubmit: (rejectionId: string) => void
  onClose: () => void
}
