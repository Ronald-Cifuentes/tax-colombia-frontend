import type { CreditNoteDraft } from '../types'

export interface CreditNoteFieldsProps {
  draft: CreditNoteDraft
  onChange: (draft: CreditNoteDraft) => void
}
