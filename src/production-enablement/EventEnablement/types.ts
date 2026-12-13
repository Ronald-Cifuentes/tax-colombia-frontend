import type { CompanyProfile } from '../../companies'

export interface EventEnablementProps {
  company: CompanyProfile
  onCompanyChanged: () => void
}
