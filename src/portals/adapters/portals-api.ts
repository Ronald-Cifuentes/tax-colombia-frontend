import { request, toWire, type QueryValue } from '../../api-client'
import {
  toReceivedPage,
  type ReceivedDocumentPage,
  type ReceivedPagePayload,
} from '../../radian-events'
import type {
  PasswordChange,
  PortalDocument,
  PortalDocumentPage,
  PortalNotice,
  PortalSearchQuery,
} from '../types'

interface PortalDocumentPayload {
  id: number
  type_document_id: number
  type_document_name: string
  date_issue: string
  identification_number: string
  customer: string
  prefix: string
  number: string
  xml: string
  pdf: string
  aceptacion?: number
}

interface PortalPagePayload {
  data: PortalDocumentPayload[]
  current_page?: number
  last_page?: number
}

function toDocument(payload: PortalDocumentPayload): PortalDocument {
  return {
    id: payload.id,
    typeDocumentId: payload.type_document_id,
    typeDocumentName: payload.type_document_name,
    dateIssue: payload.date_issue,
    companyNit: payload.identification_number,
    customer: payload.customer,
    prefix: payload.prefix,
    number: payload.number,
    xml: payload.xml,
    pdf: payload.pdf,
    tacitlyAccepted: Boolean(payload.aceptacion),
  }
}

function toPage(payload: PortalPagePayload): PortalDocumentPage {
  return {
    documents: payload.data.map(toDocument),
    currentPage: payload.current_page ?? 1,
    lastPage: payload.last_page ?? 1,
  }
}

const searchQuery = (query: PortalSearchQuery): Readonly<Record<string, QueryValue>> =>
  toWire({
    searchField: query.field || undefined,
    searchValue: query.value || undefined,
    page: query.page,
  })

export function signInOwner(password: string): Promise<unknown> {
  return request('/admin-api/portals/owner/session', { method: 'POST', body: { password } })
}

export async function fetchOwnerDocuments(query: PortalSearchQuery): Promise<PortalDocumentPage> {
  return toPage(
    await request<PortalPagePayload>('/admin-api/portals/owner/documents', {
      query: searchQuery(query),
    })
  )
}

export function changeOwnerPassword(change: PasswordChange): Promise<PortalNotice> {
  return request<PortalNotice>('/admin-api/portals/owner/password', { method: 'PUT', body: change })
}

export function checkSellerAccess(nit: string): Promise<unknown> {
  return request(`/admin-api/portals/sellers/${nit}`)
}

export function signInSeller(nit: string, password: string): Promise<unknown> {
  return request(`/admin-api/portals/sellers/${nit}/session`, {
    method: 'POST',
    body: { password },
  })
}

export async function fetchSellerDocuments(
  nit: string,
  query: PortalSearchQuery
): Promise<PortalDocumentPage> {
  return toPage(
    await request<PortalPagePayload>(`/admin-api/portals/sellers/${nit}/documents`, {
      query: searchQuery(query),
    })
  )
}

export async function fetchSellerReceivedDocuments(
  nit: string,
  query: PortalSearchQuery
): Promise<ReceivedDocumentPage> {
  return toReceivedPage(
    await request<ReceivedPagePayload>(`/admin-api/portals/sellers/${nit}/received-documents`, {
      query: searchQuery(query),
    })
  )
}

export function receiveSellerDocument(nit: string, file: File): Promise<PortalNotice> {
  const body = new FormData()
  body.append('formFileInput', file)
  return request<PortalNotice>(`/admin-api/portals/sellers/${nit}/received-documents`, {
    method: 'POST',
    body,
  })
}

export function changeSellerPassword(nit: string, change: PasswordChange): Promise<PortalNotice> {
  return request<PortalNotice>(`/admin-api/portals/sellers/${nit}/password`, {
    method: 'PUT',
    body: change,
  })
}

export function checkCustomerAccess(nit: string, customer: string): Promise<unknown> {
  return request(`/admin-api/portals/customers/${nit}/${customer}`)
}

export function signInCustomer(nit: string, customer: string, password: string): Promise<unknown> {
  return request(`/admin-api/portals/customers/${nit}/${customer}/session`, {
    method: 'POST',
    body: { password },
  })
}

export async function fetchCustomerDocuments(
  nit: string,
  customer: string
): Promise<PortalDocumentPage> {
  return toPage(
    await request<PortalPagePayload>(`/admin-api/portals/customers/${nit}/${customer}/documents`)
  )
}

export function changeCustomerPassword(
  nit: string,
  customer: string,
  change: PasswordChange
): Promise<PortalNotice> {
  return request<PortalNotice>(`/admin-api/portals/customers/${nit}/${customer}/password`, {
    method: 'PUT',
    body: change,
  })
}

export function requestPasswordRecovery(path: string): Promise<PortalNotice> {
  return request<PortalNotice>(`/admin-api/portals/${path}/password-recovery`, { method: 'POST' })
}

export function confirmPasswordRecovery(path: string, hash: string): Promise<PortalNotice> {
  return request<PortalNotice>(`/admin-api/portals/${path}/password-recovery/${hash}`, {
    method: 'POST',
  })
}

export function sendDocumentByEmail(
  fields: Readonly<Record<string, string>>
): Promise<PortalNotice & { success?: boolean }> {
  const body = new FormData()
  Object.entries(fields).forEach(([name, value]) => body.append(name, value))
  return request('/api/send-email-customer', { method: 'POST', body })
}

export function sendPortalEvent(
  fields: Readonly<Record<string, string>>
): Promise<{ success: boolean; message: string; detail?: string }> {
  const body = new FormData()
  Object.entries(fields).forEach(([name, value]) => body.append(name, value))
  return request('/api/accept-reject-document', { method: 'POST', body })
}
