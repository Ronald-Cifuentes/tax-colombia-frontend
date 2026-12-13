import type { CompanyProfile } from '../../companies'
import type { DocumentListScope } from '../types'

export interface DocumentsListProps {
  company: CompanyProfile
  scope: DocumentListScope
}

export type DocumentDialog =
  | { kind: 'response'; content: unknown }
  | { kind: 'cufe'; cufe: string }
  | { kind: 'xml'; cufe: string }
  | { kind: 'state'; documentId: number }
  | { kind: 'credit-note'; documentId: number }
  | { kind: 'bulk' }
