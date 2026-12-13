import type { SelectOption } from '../../design-system'
import type { DocumentColumnSet, PortalDocumentPage, PortalSearchQuery } from '../types'

export interface PortalDocumentsViewProps {
  title: string
  columns: DocumentColumnSet
  fields: readonly SelectOption[]
  loginHref: string
  companyNit?: string
  load: (query: PortalSearchQuery) => Promise<PortalDocumentPage>
}
