import { ApiError, resolveUrl, validationErrors, type FieldErrors } from '../api-client'
import { translate as t } from './texts'
import { VIOLATION_MESSAGES } from './consts'
import type { Violations } from './types'

export function violationMessages<Field extends string>(
  violations: Violations<Field>
): FieldErrors {
  return Object.fromEntries(
    Object.entries(violations).map(([field, violation]) => [
      field,
      [t(VIOLATION_MESSAGES[violation as keyof typeof VIOLATION_MESSAGES])],
    ])
  )
}

export function joinedMessages(errors: FieldErrors): string {
  return Object.values(errors).flat().join('\n')
}

export function failureMessage(
  error: unknown,
  fallback: string
): { errors: FieldErrors | null; message: string } {
  const errors = validationErrors(error)
  if (errors) return { errors, message: joinedMessages(errors) }
  const payload = error instanceof ApiError ? error.payload : {}
  return { errors: null, message: payload.error || payload.message || fallback }
}

export function absoluteUrl(path: string): string {
  return new URL(resolveUrl(path), globalThis.location.origin).toString()
}
