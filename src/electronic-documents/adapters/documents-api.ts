import { request, toWire } from '../../api-client'
import type {
  DocumentListScope,
  DocumentPage,
  DocumentQuery,
  DocumentRecord,
  InvoiceRequest,
  IssuedDocument,
} from '../types'

interface DocumentPayload {
  id: number
  identification_number: string
  prefix: string | null
  number: string
  date_issue: string
  ambient_id: number
  state_document_id: number | null
  type_document: { id: number; name: string }
  client: {
    name?: string | null
    identification_number?: string | null
    dv?: string | null
    type_document_identification_name?: string | null
  } | null
  total_tax: number | string
  subtotal: number | string
  total: number | string
  xml: string
  pdf: string
  cufe: string | null
  response_dian: unknown
  request_api: InvoiceRequest | null
}

interface DocumentPagePayload {
  data: DocumentPayload[]
  current_page: number
  last_page: number
  total: number
}

interface RecordPayload {
  key: number
  number: string
  client: string
  currency: string
  date: string
  sale: string
  total_discount: string
  total_tax: string
  subtotal: string
  total: string
  xml: string
  pdf: string
}

function toDocument(payload: DocumentPayload): IssuedDocument {
  return {
    id: payload.id,
    companyNit: payload.identification_number,
    prefix: payload.prefix ?? '',
    number: payload.number,
    dateIssue: payload.date_issue,
    ambientId: payload.ambient_id,
    isValid: Boolean(payload.state_document_id),
    typeDocumentId: payload.type_document.id,
    typeDocumentName: payload.type_document.name,
    client: payload.client && {
      name: payload.client.name ?? null,
      identificationNumber: payload.client.identification_number ?? null,
      dv: payload.client.dv ?? null,
      documentTypeName: payload.client.type_document_identification_name ?? null,
    },
    totalTax: Number(payload.total_tax),
    subtotal: Number(payload.subtotal),
    total: Number(payload.total),
    xml: payload.xml,
    pdf: payload.pdf,
    cufe: payload.cufe,
    responseDian: payload.response_dian,
    requestApi: payload.request_api,
  }
}

export async function fetchCompanyDocuments(
  nit: string,
  scope: DocumentListScope,
  query: DocumentQuery
): Promise<DocumentPage> {
  const payload = await request<DocumentPagePayload>(`/admin-api/companies/${nit}/documents`, {
    query: toWire({
      scope,
      searchField: query.field,
      search: query.term,
      searchTo: query.to,
      page: query.page,
    }),
  })
  return {
    documents: payload.data.map(toDocument),
    currentPage: payload.current_page,
    lastPage: payload.last_page,
    total: payload.total,
  }
}

export function fetchDocumentXml(nit: string, cufe: string): Promise<unknown> {
  return request(`/admin-api/companies/${nit}/documents/${cufe}/xml`)
}

export function confirmDocumentState(id: number): Promise<unknown> {
  return request(`/admin-api/documents/${id}/state`, { method: 'POST' })
}

export async function fetchDocumentRecords(): Promise<DocumentRecord[]> {
  const { data } = await request<{ data: RecordPayload[] }>('/admin-api/documents/records')
  return data.map(record => ({
    key: record.key,
    number: record.number,
    client: record.client,
    currency: record.currency,
    date: record.date,
    sale: record.sale,
    totalDiscount: record.total_discount,
    totalTax: record.total_tax,
    subtotal: record.subtotal,
    total: record.total,
    xml: record.xml,
    pdf: record.pdf,
  }))
}

export function nextConsecutive(
  apiToken: string,
  typeDocumentId: number,
  prefix: string
): Promise<{ number: number }> {
  return request('/api/ubl2.1/next-consecutive', {
    method: 'POST',
    body: toWire({ typeDocumentId, prefix }),
    bearerToken: apiToken,
  })
}

export function sendCreditNote(apiToken: string, payload: unknown): Promise<unknown> {
  return request('/api/ubl2.1/credit-note', {
    method: 'POST',
    body: payload,
    bearerToken: apiToken,
  })
}

export function sendInvoice(apiToken: string, payload: unknown): Promise<unknown> {
  return request('/api/ubl2.1/invoice', { method: 'POST', body: payload, bearerToken: apiToken })
}
