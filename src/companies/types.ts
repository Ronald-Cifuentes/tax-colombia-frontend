interface CompanyCertificate {
  name: string
  expiresOn: string | null
}

export interface CompanySummary {
  id: number
  identificationNumber: string
  dv: string
  totalDocuments: number
  userName: string
  userEmail: string
  apiToken: string
  typeDocumentIdentificationId: number
  typeRegimeId: number
  typeLiabilityId: number
  municipalityId: number
  merchantRegistration: string
  address: string
  phone: string
  certificate: CompanyCertificate | null
}

export interface CompanyDirectory {
  companies: readonly CompanySummary[]
  canCreateCompanies: boolean
}

export type CompanyFilterField = 'nit' | 'email' | 'name'

export interface CompanyUpdate {
  identification_number: string
  dv: string
  type_document_identification_id: string
  type_regime_id: string
  type_liability_id: string
  municipality_id: string
  merchant_registration: string
  phone: string
  address: string
}

export interface CompanyRecord {
  key: number
  identificationNumber: string
  name: string
  email: string
  createdAt: string
  token: string
}

export type DocumentScope = 'invoice' | 'support' | 'event'

export interface SoftwareCredentials {
  identifier: string
  pin: string
}

export interface EnvironmentStatus {
  environmentId: number
  softwareUrl: string | null
  software: SoftwareCredentials | null
}

export interface CompanyProfile {
  id: number
  identificationNumber: string
  dv: string
  name: string
  email: string
  apiToken: string
  environments: Readonly<Record<DocumentScope, EnvironmentStatus>>
}
