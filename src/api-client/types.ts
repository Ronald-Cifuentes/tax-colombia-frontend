type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type QueryValue = string | number | undefined

export interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  query?: Readonly<Record<string, QueryValue>>
  bearerToken?: string
}

export interface ApiErrorPayload {
  message?: string
  error?: string
  errors?: Readonly<Record<string, readonly string[]>>
}

export interface DownloadedFile {
  blob: Blob
  filename: string
  contentType: string
}

export type RemoteState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'failed'; error: unknown }
