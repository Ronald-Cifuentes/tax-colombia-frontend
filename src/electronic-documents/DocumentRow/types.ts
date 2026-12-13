import type { DocumentDialog } from '../DocumentsList/types'
import type { IssuedDocument } from '../types'

export interface DocumentRowProps {
  document: IssuedDocument
  position: number
  canCreditNote: boolean
  onOpen: (dialog: DocumentDialog) => void
}
