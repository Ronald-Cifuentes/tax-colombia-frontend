import type { CompanyProfile } from '../../companies'

export interface SoftwareFormProps {
  company: CompanyProfile
  scope: 'invoice' | 'support'
  onSaved: (message: string) => void
  onFailed: (messages: readonly string[]) => void
}
