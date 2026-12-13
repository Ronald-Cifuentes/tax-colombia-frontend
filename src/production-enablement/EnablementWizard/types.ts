import type { CompanyProfile } from '../../companies'

export interface EnablementWizardProps {
  company: CompanyProfile
  scope: 'invoice' | 'support'
  onCompanyChanged: () => void
}

export interface Flash {
  tone: 'success' | 'danger'
  messages: readonly string[]
}
