import { request } from '../../api-client'
import type {
  CompanyDirectory,
  CompanyProfile,
  CompanyRecord,
  CompanySummary,
  CompanyUpdate,
  DocumentScope,
  EnvironmentStatus,
} from '../types'

interface CompanyPayload {
  id: number
  identification_number: string
  dv: string
  total_documents: number
  user: { name: string; email: string; api_token: string }
  type_document_identification_id: number
  type_regime_id: number
  type_liability_id: number
  municipality_id: number
  merchant_registration: string
  address: string
  phone: string
  certificate: { name: string; expiration_date: string | null } | null
}

interface DirectoryPayload {
  companies: CompanyPayload[]
  can_create_companies: boolean
}

export interface MessagePayload {
  success?: boolean
  message?: string
}

function toSummary(company: CompanyPayload): CompanySummary {
  return {
    id: company.id,
    identificationNumber: company.identification_number,
    dv: company.dv,
    totalDocuments: company.total_documents,
    userName: company.user.name,
    userEmail: company.user.email,
    apiToken: company.user.api_token,
    typeDocumentIdentificationId: company.type_document_identification_id,
    typeRegimeId: company.type_regime_id,
    typeLiabilityId: company.type_liability_id,
    municipalityId: company.municipality_id,
    merchantRegistration: company.merchant_registration,
    address: company.address,
    phone: company.phone,
    certificate: company.certificate && {
      name: company.certificate.name,
      expiresOn: company.certificate.expiration_date,
    },
  }
}

export async function fetchCompanyDirectory(): Promise<CompanyDirectory> {
  const payload = await request<DirectoryPayload>('/admin-api/companies')
  return {
    companies: payload.companies.map(toSummary),
    canCreateCompanies: payload.can_create_companies,
  }
}

export function updateCompany(id: number, values: CompanyUpdate): Promise<MessagePayload> {
  return request<MessagePayload>(`/admin-api/companies/${id}`, { method: 'PUT', body: values })
}

export function uploadLogo(apiToken: string, logo: string): Promise<MessagePayload> {
  return request<MessagePayload>('/api/ubl2.1/config/logo', {
    method: 'PUT',
    body: { logo },
    bearerToken: apiToken,
  })
}

export function uploadCertificate(
  apiToken: string,
  certificate: string,
  password: string
): Promise<MessagePayload> {
  return request<MessagePayload>('/api/ubl2.1/config/certificate', {
    method: 'PUT',
    body: { certificate, password },
    bearerToken: apiToken,
  })
}

interface RecordPayload {
  key: number
  identification_number: string | null
  name: string
  email: string
  created_at: string
  token: string
}

export async function fetchCompanyRecords(): Promise<CompanyRecord[]> {
  const { data } = await request<{ data: RecordPayload[] }>('/admin-api/companies/records')
  return data
    .filter(record => record.identification_number !== null)
    .map(record => ({
      key: record.key,
      identificationNumber: String(record.identification_number),
      name: record.name,
      email: record.email,
      createdAt: record.created_at,
      token: record.token,
    }))
}

interface EnvironmentPayload {
  environment_id: number
  software_url: string | null
  software: { identifier: string; pin: string } | null
}

interface ProfilePayload {
  id: number
  identification_number: string
  dv: string
  name: string
  email: string
  api_token: string
  environments: Record<DocumentScope, EnvironmentPayload>
}

function toEnvironment(payload: EnvironmentPayload): EnvironmentStatus {
  return {
    environmentId: payload.environment_id,
    softwareUrl: payload.software_url,
    software: payload.software,
  }
}

export async function fetchCompanyProfile(nit: string): Promise<CompanyProfile> {
  const payload = await request<ProfilePayload>(`/admin-api/companies/${nit}`)
  return {
    id: payload.id,
    identificationNumber: payload.identification_number,
    dv: payload.dv,
    name: payload.name,
    email: payload.email,
    apiToken: payload.api_token,
    environments: {
      invoice: toEnvironment(payload.environments.invoice),
      support: toEnvironment(payload.environments.support),
      event: toEnvironment(payload.environments.event),
    },
  }
}
