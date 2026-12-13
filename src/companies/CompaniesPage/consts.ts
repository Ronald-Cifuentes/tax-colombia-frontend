import type { CatalogName } from '../../catalogs'
import type { TranslationKey } from '../texts'
import type { CompanyFilterField } from '../types'

export const FILTER_FIELDS: readonly { value: CompanyFilterField; label: TranslationKey }[] = [
  { value: 'nit', label: 'companies.filterNit' },
  { value: 'email', label: 'companies.filterEmail' },
  { value: 'name', label: 'companies.filterName' },
]

export const COMPANY_FORM_CATALOGS: readonly CatalogName[] = [
  'type_document_identifications',
  'type_regimes',
  'type_liabilities',
  'municipalities',
]
