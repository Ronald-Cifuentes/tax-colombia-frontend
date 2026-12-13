import type { CompanyProfile } from '../../companies'
import type { Resolution } from '../../resolutions'
import type { DocumentDialog } from '../DocumentsList/types'
import type { BatchOutcome } from '../batch/send'
import type { IssuedDocument } from '../types'

export interface DocumentDialogsProps {
  dialog: DocumentDialog | null
  company: CompanyProfile
  documents: readonly IssuedDocument[]
  creditResolutions: readonly Resolution[]
  onClose: () => void
  onChanged: () => void
}

interface ClosableProps {
  onClose: () => void
}

export interface JsonModalProps extends ClosableProps {
  title: string
  content: string
}

export interface CufeModalProps extends ClosableProps {
  cufe: string
}

export interface XmlQueryModalProps extends ClosableProps {
  nit: string
  cufe: string
}

export interface StateModalProps extends ClosableProps {
  documentId: number
  onChanged: () => void
}

export interface CreditNoteModalProps extends ClosableProps {
  company: CompanyProfile
  document: IssuedDocument
  resolutions: readonly Resolution[]
  onChanged: () => void
}

export type CreditNoteStage =
  | { step: 'choose' }
  | { step: 'processing'; prefix: string }
  | { step: 'done' }
  | { step: 'rejected'; message: string }
  | { step: 'failed'; message: string }

export type BatchKind = 'sales' | 'health'

export interface BulkUploadModalProps extends ClosableProps {
  company: CompanyProfile
  onChanged: () => void
}

export interface BatchResultsProps {
  kind: BatchKind
  finished: boolean
  prepared: string
  outcomes: readonly BatchOutcome[]
  failures: readonly string[]
}
