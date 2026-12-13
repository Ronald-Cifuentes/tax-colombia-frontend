import { ApiError, resolveUrl } from '../api-client'
import { UNAUTHENTICATED } from './consts'
import type { PortalDocument, PortalNotice, PortalSearchQuery } from './types'

export function downloadUrl(nit: string, file: string): string {
  return resolveUrl(`/api/download/${nit}/${file}`)
}

export function attachmentFiles(document: PortalDocument): { attached: string; zip: string } {
  const reference = `${document.prefix}${document.number}`
  return { attached: `Attachment-${reference}.xml`, zip: `ZipAttachm-${reference}.xml` }
}

export function readSearch(search: URLSearchParams): PortalSearchQuery {
  return {
    field: search.get('searchfield') ?? '',
    value: search.get('searchvalue') ?? '',
    page: Number(search.get('page') ?? 1),
  }
}

export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ApiError && error.status === UNAUTHENTICATED
}

export function noticeFrom(error: unknown, fallback: PortalNotice): PortalNotice {
  if (!(error instanceof ApiError)) return fallback
  const payload = error.payload as Partial<PortalNotice>
  return { title: payload.title ?? fallback.title, message: payload.message ?? fallback.message }
}

export function writeSearch(query: PortalSearchQuery): string {
  const params = new URLSearchParams()
  if (query.field) params.set('searchfield', query.field)
  if (query.value) params.set('searchvalue', query.value)
  if (query.page > 1) params.set('page', String(query.page))
  return params.toString()
}
