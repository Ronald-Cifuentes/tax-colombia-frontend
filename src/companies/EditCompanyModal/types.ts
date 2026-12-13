import type { IconType } from 'react-icons'
import type { ButtonVariant } from '../../design-system'
import type { TranslationKey } from '../texts'
import type { Signal } from '@preact/signals-react'
import type { RemoteState } from '../../api-client'
import type { CatalogName, Catalogs } from '../../catalogs'
import type { CompanySummary } from '../types'

export type EditTab = 'info' | 'logo' | 'token' | 'certificate'

export interface EditCompanyModalProps {
  company: CompanySummary | null
  catalogs: RemoteState<Catalogs<CatalogName>>
  onClose: () => void
  onUpdated: () => void
}

export interface CompanyFormProps {
  company: CompanySummary
  formId: string
  busy: Signal<boolean>
}

export interface CompanyInfoFormProps extends CompanyFormProps {
  catalogs: RemoteState<Catalogs<CatalogName>>
  onSaved: () => void
}

export interface CertificateFormProps extends CompanyFormProps {
  onSaved: () => void
}

export interface TokenPanelProps {
  apiToken: string
}

export interface SubmitAction {
  form: string
  variant: ButtonVariant
  icon: IconType
  label: TranslationKey
  busyLabel: TranslationKey
}
