import type { CompanyProfile } from '../../companies'
import type { DocumentListScope } from '../types'

export interface DocumentsHeaderProps {
  company: CompanyProfile
  scope: DocumentListScope
  onBulkUpload: () => void
}
