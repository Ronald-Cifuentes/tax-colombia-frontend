import type { CompanyProfile } from '../../companies'

export interface ResolutionsTabProps {
  company: CompanyProfile
  scope: 'invoice' | 'support'
}

export type EnvironmentKey = 'hab' | 'prod'
