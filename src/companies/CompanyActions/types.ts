import type { CompanySummary } from '../types'

export interface CompanyActionsProps {
  company: CompanySummary
  onEdit: () => void
}
