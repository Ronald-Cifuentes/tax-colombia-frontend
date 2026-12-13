import { apiBaseUrl } from './config'
import { ApiError } from './api-error'
import type { ApiErrorPayload, DownloadedFile, RequestOptions } from './types'

const JSON_TYPE = 'application/json'
const FILENAME_PATTERN = /filename="?([^";]+)"?/
const DEFAULT_FILENAME = 'archivo'

function buildUrl(path: string, query: RequestOptions['query'] = {}): string {
  const search = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') search.append(name, String(value))
  }
  const suffix = search.toString()
  const queryString = suffix ? `?${suffix}` : ''
  return `${apiBaseUrl()}${path}${queryString}`
}

function buildInit({ method = 'GET', body, bearerToken }: RequestOptions): RequestInit {
  const headers: Record<string, string> = {
    Accept: JSON_TYPE,
    'X-Requested-With': 'XMLHttpRequest',
  }
  if (bearerToken) headers.Authorization = `Bearer ${bearerToken}`
  if (body === undefined || body instanceof FormData) {
    return { method, headers, body, credentials: 'include' }
  }
  headers['Content-Type'] = JSON_TYPE
  return { method, headers, body: JSON.stringify(body), credentials: 'include' }
}

async function readPayload(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes(JSON_TYPE)) return response.json()
  const text = await response.text()
  return text ? { message: text } : {}
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(buildUrl(path, options.query), buildInit(options))
  const payload = await readPayload(response)
  if (!response.ok) throw new ApiError(response.status, payload as ApiErrorPayload)
  return payload as T
}

export async function requestFile(
  path: string,
  options: RequestOptions = {}
): Promise<DownloadedFile> {
  const response = await fetch(buildUrl(path, options.query), buildInit(options))
  const contentType = response.headers.get('content-type') ?? ''
  if (!response.ok || contentType.includes(JSON_TYPE)) {
    throw new ApiError(response.status, (await readPayload(response)) as ApiErrorPayload)
  }
  const disposition = response.headers.get('content-disposition') ?? ''
  return {
    blob: await response.blob(),
    filename: FILENAME_PATTERN.exec(disposition)?.[1] ?? DEFAULT_FILENAME,
    contentType,
  }
}

export function resolveUrl(path: string, query?: RequestOptions['query']): string {
  return buildUrl(path, query)
}
