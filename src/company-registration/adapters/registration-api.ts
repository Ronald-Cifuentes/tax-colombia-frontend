import { request, toWire } from '../../api-client'
import type {
  CompanyForm,
  ConfigResponse,
  CreditNoteDraft,
  ExistingResolution,
  ResolutionDraft,
  RutExtraction,
} from '../types'

const SALES_INVOICE_TYPE_DOCUMENT_ID = 1

interface ResolutionListPayload {
  resolutions?: readonly {
    type_document_id: number | string
    prefix: string
    resolution: string | null
  }[]
}

export function extractRut(file: File): Promise<RutExtraction> {
  const body = new FormData()
  body.append('rut', file)
  return request<RutExtraction>('/admin-api/companies/rut', { method: 'POST', body })
}

export function createCompany(form: CompanyForm): Promise<ConfigResponse> {
  return request<ConfigResponse>(`/api/ubl2.1/config/${form.nit}/${form.dv}`, {
    method: 'POST',
    body: toWire({
      ...form,
      generatedToDate: 0,
      departmentId: Number(form.department_id),
      municipalityId: Number(form.municipality_id),
      typeDocumentIdentificationId: Number(form.type_document_identification_id),
      typeLiabilityId: Number(form.type_liability_id),
      typeOrganizationId: Number(form.type_organization_id),
      typeRegimeId: Number(form.type_regime_id),
    }),
  })
}

export function saveSoftware(token: string, id: string, pin: string): Promise<ConfigResponse> {
  return request<ConfigResponse>('/api/ubl2.1/config/software', {
    method: 'PUT',
    body: { id, pin, idsupportdocument: null, pinsupportdocument: null },
    bearerToken: token,
  })
}

export async function findInvoiceResolution(
  token: string,
  nit: string
): Promise<ExistingResolution | null> {
  const payload = await request<ResolutionListPayload>(
    `/api/ubl2.1/table/resolutions/${nit}/${SALES_INVOICE_TYPE_DOCUMENT_ID}`,
    { bearerToken: token }
  )
  const list = payload.resolutions ?? []
  const found =
    list.find(item => Number(item.type_document_id) === SALES_INVOICE_TYPE_DOCUMENT_ID) ?? list[0]
  return found ? { prefix: found.prefix, resolution: found.resolution } : null
}

export function saveResolution(
  token: string,
  draft: ResolutionDraft | CreditNoteDraft
): Promise<ConfigResponse> {
  return request<ConfigResponse>('/api/ubl2.1/config/resolution', {
    method: 'PUT',
    body: { ...draft, from: Number(draft.from), to: Number(draft.to) },
    bearerToken: token,
  })
}
