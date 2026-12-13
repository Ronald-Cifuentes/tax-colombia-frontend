import type { NumberingRange, NumberingRangeResult } from './types'
import { toWire } from '../api-client'

interface RangePayload {
  Prefix?: string
  ResolutionNumber?: string
  ResolutionDate?: string
  FromNumber?: string
  ToNumber?: string
  ValidDateFrom?: string
  ValidDateTo?: string
  TechnicalKey?: string | { _attributes?: { nil?: string } }
}

interface NumberingEnvelope {
  ResponseDian: {
    Envelope: {
      Body: {
        GetNumberingRangeResponse: {
          GetNumberingRangeResult: {
            OperationDescription?: string
            ResponseList?: { NumberRangeResponse?: RangePayload | RangePayload[] }
          }
        }
      }
    }
  }
}

function technicalKey(value: RangePayload['TechnicalKey']): string {
  if (typeof value === 'object') return ''
  return value ?? ''
}

function toRange(payload: RangePayload): NumberingRange {
  return {
    prefix: payload.Prefix ?? '',
    resolutionNumber: payload.ResolutionNumber ?? '',
    resolutionDate: payload.ResolutionDate ?? '',
    fromNumber: payload.FromNumber ?? '',
    toNumber: payload.ToNumber ?? '',
    validDateFrom: payload.ValidDateFrom ?? '',
    validDateTo: payload.ValidDateTo ?? '',
    technicalKey: technicalKey(payload.TechnicalKey),
  }
}

export function readNumberingRanges(answer: unknown): NumberingRangeResult | null {
  try {
    const result = (answer as NumberingEnvelope).ResponseDian.Envelope.Body
      .GetNumberingRangeResponse.GetNumberingRangeResult
    const listed = result.ResponseList?.NumberRangeResponse
    const ranges = listed === undefined ? [] : [listed].flat()
    return { ranges: ranges.map(toRange), description: result.OperationDescription ?? '' }
  } catch {
    return null
  }
}

export function creationLink(nit: string, range: NumberingRange): string {
  const query = new URLSearchParams(
    toWire({
      prefix: range.prefix,
      resolution: range.resolutionNumber,
      resolutionDate: range.resolutionDate,
      from: range.fromNumber,
      to: range.toNumber,
      dateFrom: range.validDateFrom,
      dateTo: range.validDateTo,
      technicalKey: range.technicalKey,
    })
  )
  return `/companies/${nit}/configuration/resolutions/create?${query.toString()}`
}
