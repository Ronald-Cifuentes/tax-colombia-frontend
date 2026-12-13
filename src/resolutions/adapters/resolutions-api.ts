import { request, toWire } from '../../api-client'
import type { Resolution, ResolutionInput, ResolutionPage } from '../types'

interface ResolutionPayload {
  id: number
  type_document_id: number
  type_document: { name: string; code: string } | null
  prefix: string
  resolution: string | null
  resolution_date: string | null
  technical_key: string | null
  from: number | null
  to: number | null
  date_from: string | null
  date_to: string | null
  type_environment_id: number | null
}

interface ResolutionPagePayload {
  data: ResolutionPayload[]
  current_page: number
  last_page: number
}

export interface ResolutionOutcome {
  success?: boolean
  message?: string
}

function toResolution(payload: ResolutionPayload): Resolution {
  return {
    id: payload.id,
    typeDocumentId: payload.type_document_id,
    typeDocumentName: payload.type_document?.name ?? '',
    typeDocumentCode: payload.type_document?.code ?? '',
    prefix: payload.prefix,
    resolution: payload.resolution,
    resolutionDate: payload.resolution_date,
    technicalKey: payload.technical_key,
    from: payload.from,
    to: payload.to,
    dateFrom: payload.date_from,
    dateTo: payload.date_to,
    environmentId: payload.type_environment_id,
  }
}

function path(nit: string): string {
  return `/admin-api/companies/${nit}/resolutions`
}

export async function fetchResolutions(
  nit: string,
  typeDocumentIds?: readonly number[],
  page?: number
): Promise<ResolutionPage> {
  const payload = await request<ResolutionPagePayload>(path(nit), {
    query: toWire({ typeDocumentIds: typeDocumentIds?.join(','), page }),
  })
  return {
    resolutions: payload.data.map(toResolution),
    currentPage: payload.current_page,
    lastPage: payload.last_page,
  }
}

export function createResolution(nit: string, input: ResolutionInput): Promise<ResolutionOutcome> {
  return request<ResolutionOutcome>(path(nit), { method: 'POST', body: input })
}

export function updateResolution(
  nit: string,
  id: number,
  input: ResolutionInput
): Promise<ResolutionOutcome> {
  return request<ResolutionOutcome>(`${path(nit)}/${id}`, { method: 'PUT', body: input })
}

export function adoptCompanyEnvironment(nit: string, id: number): Promise<ResolutionOutcome> {
  return request<ResolutionOutcome>(`${path(nit)}/${id}/environment`, { method: 'PATCH' })
}
