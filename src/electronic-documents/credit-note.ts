import type { IssuedDocument } from './types'
import { toWire } from '../api-client'

const CREDIT_NOTE_TYPE = 4

const COLOMBIA_OFFSET_MILLISECONDS = 5 * 60 * 60 * 1000

const TIME_LENGTH = 8

export interface CreditNoteNumbering {
  prefix: string
  resolutionNumber: string
  number: number
}

export function colombianDateTime(now: Date): { date: string; time: string } {
  const local = new Date(now.getTime() - COLOMBIA_OFFSET_MILLISECONDS)
  const [date, clock] = local.toISOString().split('T')
  return { date, time: clock.slice(0, TIME_LENGTH) }
}

export function buildCreditNote(
  document: IssuedDocument,
  { prefix, resolutionNumber, number }: CreditNoteNumbering,
  now: Date
): Record<string, unknown> {
  const original = document.requestApi ?? {}
  const { date, time } = colombianDateTime(now)
  return toWire({
    billingReference: toWire({
      number: document.prefix + document.number,
      uuid: document.cufe,
      issueDate: document.dateIssue.split(' ')[0],
    }),
    resolutionNumber,
    discrepancyresponsecode: 2,
    discrepancyresponsedescription: 'NOTA DE CREDITO GENERADA AUTOMATICAMENTE',
    notes: 'NOTA DE CREDITO',
    prefix,
    number,
    typeDocumentId: CREDIT_NOTE_TYPE,
    date,
    time,
    sendmail: original.sendmail ?? false,
    sendmailtome: original.sendmailtome ?? false,
    seze: '2021-2017',
    headNote: original.head_note ?? '',
    footNote: original.foot_note ?? '',
    customer: original.customer,
    allowanceCharges: original.allowance_charges,
    taxTotals: original.tax_totals,
    legalMonetaryTotals: original.legal_monetary_totals,
    creditNoteLines: (original.invoice_lines ?? []).map(line =>
      toWire({
        unitMeasureId: line.unit_measure_id,
        invoicedQuantity: line.invoiced_quantity,
        lineExtensionAmount: line.line_extension_amount,
        freeOfChargeIndicator: line.free_of_charge_indicator,
        taxTotals: line.tax_totals,
        description: line.description,
        notes: line.notes ?? '',
        code: line.code,
        typeItemIdentificationId: line.type_item_identification_id,
        priceAmount: line.price_amount,
        baseQuantity: line.base_quantity,
      })
    ),
  })
}

export const CREDIT_NOTE_TYPE_DOCUMENT_ID = CREDIT_NOTE_TYPE
