import { ApiError } from '../../api-client'
import { sendInvoice } from '../adapters/documents-api'
import { dianErrors, sendBillResult } from '../dian-response'
import { normalizeInvoiceTotals } from './totals'
import { cellText } from './values'

export interface BatchOutcome {
  number: string
  accepted: boolean
  message: string
  details: string[]
  payload: string
}

interface InvoiceAnswer {
  ResponseDian?: unknown
  message?: string
  error?: string
  errors?: unknown
}

function listedErrors(errors: unknown): string[] {
  if (Array.isArray(errors)) return errors.map(cellText)
  if (errors && typeof errors === 'object') return Object.values(errors).flat().map(cellText)
  return errors ? [cellText(errors)] : []
}

function answerDetails(answer: InvoiceAnswer): string[] {
  const texts = [answer.error, answer.message].filter(
    (text): text is string => typeof text === 'string' && text !== ''
  )
  return [...texts, ...listedErrors(answer.errors)]
}

export async function sendBatchInvoice(
  apiToken: string,
  invoice: Record<string, unknown>
): Promise<BatchOutcome> {
  const notes = normalizeInvoiceTotals(invoice)
  let answer: InvoiceAnswer
  try {
    answer = (await sendInvoice(apiToken, invoice)) as InvoiceAnswer
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    answer = error.payload
  }
  const result = sendBillResult(answer.ResponseDian)
  return {
    number: String(invoice.number),
    accepted: result?.StatusCode === '00' && result.IsValid === 'true',
    message: answer.message ?? '',
    details: [...notes, ...answerDetails(answer), ...dianErrors(answer.ResponseDian)],
    payload: JSON.stringify(invoice, null, 2),
  }
}
