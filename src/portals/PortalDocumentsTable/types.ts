import type { DocumentColumnSet, PortalDocument } from '../types'

export interface PortalDocumentsTableProps {
  documents: readonly PortalDocument[]
  columns: DocumentColumnSet
  companyNit?: string
  onSend: (document: PortalDocument) => void
  onTacitAccept?: (document: PortalDocument) => void
}
