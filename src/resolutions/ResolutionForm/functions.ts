import { toWire } from '../../api-client'
import type { Resolution, ResolutionPrefill } from '../types'

export function initialType(
  resolution: Resolution | undefined,
  fallback: number | undefined
): string {
  return String(resolution?.typeDocumentId ?? fallback ?? '')
}

export function resolutionDefaults(
  resolution: Resolution | undefined,
  prefill: ResolutionPrefill
): ResolutionPrefill {
  if (!resolution) return prefill
  return {
    prefix: resolution.prefix,
    resolution: resolution.resolution ?? undefined,
    from: resolution.from === null ? undefined : String(resolution.from),
    to: resolution.to === null ? undefined : String(resolution.to),
    ...toWire({
      resolutionDate: resolution.resolutionDate ?? undefined,
      technicalKey: resolution.technicalKey ?? undefined,
      dateFrom: resolution.dateFrom ?? undefined,
      dateTo: resolution.dateTo ?? undefined,
    }),
  }
}
