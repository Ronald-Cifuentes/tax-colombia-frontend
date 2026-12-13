import { request, requestFile, type DownloadedFile, toWire } from '../../api-client'
import type {
  EventCode,
  EventOutcome,
  EventQuery,
  ReceivedDocument,
  ReceivedDocumentPage,
} from '../types'

interface ReceivedPayload {
  id: number
  type_document_id: number
  type_document_name: string
  date_issue: string
  identification_number: string
  dv: string
  name_seller: string
  prefix: string
  number: string
  total_tax: number | string
  total: number | string
  xml: string
  pdf: string
  cufe: string
  acu_recibo: number
  rec_bienes: number
  aceptacion: number
  rechazo: number
}

interface ReceivedPagePayload {
  data: ReceivedPayload[]
  current_page: number
  last_page: number
  total: number
}

export interface EventRequest {
  document: ReceivedDocument
  customerNit: string
  eventCode: EventCode
  rejectionId?: string
}

function toReceived(payload: ReceivedPayload): ReceivedDocument {
  return {
    id: payload.id,
    typeDocumentId: payload.type_document_id,
    typeDocumentName: payload.type_document_name,
    dateIssue: payload.date_issue,
    sellerNit: payload.identification_number,
    sellerDv: payload.dv,
    sellerName: payload.name_seller,
    prefix: payload.prefix,
    number: payload.number,
    totalTax: Number(payload.total_tax),
    total: Number(payload.total),
    xml: payload.xml,
    pdf: payload.pdf,
    cufe: payload.cufe,
    acknowledged: payload.acu_recibo === 1,
    goodsReceived: payload.rec_bienes === 1,
    accepted: payload.aceptacion === 1,
    rejected: payload.rechazo === 1,
  }
}

export function toReceivedPage(payload: ReceivedPagePayload): ReceivedDocumentPage {
  return {
    documents: payload.data.map(toReceived),
    currentPage: payload.current_page,
    lastPage: payload.last_page,
    total: payload.total,
  }
}

export async function fetchReceivedDocuments(
  nit: string,
  query: EventQuery
): Promise<ReceivedDocumentPage> {
  return toReceivedPage(
    await request<ReceivedPagePayload>(`/admin-api/companies/${nit}/received-documents`, {
      query: toWire({
        searchField: query.field,
        search: query.term,
        searchTo: query.to,
        page: query.page,
      }),
    })
  )
}

export function sendEvent({
  document,
  customerNit,
  eventCode,
  rejectionId,
}: EventRequest): Promise<EventOutcome & { detail?: string }> {
  const form = new FormData()
  const fields: [string, string][] = [
    ['company_idnumber', document.sellerNit],
    ['company_dv', document.sellerDv],
    ['company_name', document.sellerName],
    ['customer_idnumber', customerNit],
    ['prefix', document.prefix],
    ['docnumber', document.number],
    ['issuedate', document.dateIssue],
    ['cufe', document.cufe],
    ['eventcode', String(eventCode)],
  ]
  for (const [name, value] of fields) form.append(name, value)
  if (rejectionId) form.append('rejection_id', rejectionId)
  return request('/api/accept-reject-document', { method: 'POST', body: form })
}

export function downloadReceivedFile(customerNit: string, file: string): Promise<DownloadedFile> {
  return requestFile(`/api/receivedfile/${customerNit}/${file}`)
}

export type { ReceivedPagePayload }
