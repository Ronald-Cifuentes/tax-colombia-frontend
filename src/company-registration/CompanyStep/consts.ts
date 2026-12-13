import { toWire } from '../../api-client'
import type { CatalogEntry, CatalogName } from '../../catalogs'
import type { CompanyField } from '../types'
import type { FieldSpan } from './types'

export const COMPANY_CATALOGS: readonly CatalogName[] = [
  'type_document_identifications',
  'type_organizations',
  'type_regimes',
  'type_liabilities',
  'departments',
  'municipalities',
]

export const EMPTY_CATALOGS: Readonly<Record<string, readonly CatalogEntry[]>> = Object.fromEntries(
  COMPANY_CATALOGS.map(name => [name, []])
)

export const FIELD_SPANS: Readonly<Record<CompanyField, FieldSpan>> = toWire({
  typeDocumentIdentificationId: 'half',
  nit: 'half',
  dv: 'quarter',
  businessName: 'threeQuarters',
  merchantRegistration: 'half',
  phone: 'half',
  email: 'half',
  address: 'half',
  departmentId: 'half',
  municipalityId: 'half',
  typeLiabilityId: 'third',
  typeOrganizationId: 'third',
  typeRegimeId: 'third',
} as const)
