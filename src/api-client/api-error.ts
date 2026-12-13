import type { ApiErrorPayload } from './types'

export class ApiError extends Error {
  readonly status: number
  readonly payload: ApiErrorPayload

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message ?? payload.error ?? `HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

export type FieldErrors = Readonly<Record<string, readonly string[]>>

export function validationErrors(error: unknown): FieldErrors | null {
  return error instanceof ApiError && error.status === 422 ? (error.payload.errors ?? null) : null
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function serverMessage(error: unknown, fallback: string): string {
  return (error instanceof ApiError && error.payload.message) || fallback
}
