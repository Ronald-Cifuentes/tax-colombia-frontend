import {
  COMMENT_MARKER,
  DOCUMENTED_CREDIT_NOTE_EXAMPLE,
  DOCUMENTED_INVOICE_EXAMPLE,
  defaultInvoiceJson,
} from './examples'
import { stripComments } from './invoice-json'
import { toWire } from '../api-client'

describe('defaultInvoiceJson', () => {
  it('stamps the current local date and time into a valid invoice', () => {
    const invoice = JSON.parse(defaultInvoiceJson(new Date(2026, 0, 5, 7, 8, 9)))

    expect(invoice).toMatchObject(
      toWire({ date: '2026-01-05', time: '07:08:09', prefix: 'SETP', typeDocumentId: 1 })
    )
    expect(invoice.invoice_lines).toHaveLength(3)
  })
})

describe('documented examples', () => {
  it('annotate every field and become valid JSON once comments are stripped', () => {
    expect(DOCUMENTED_INVOICE_EXAMPLE).toContain(
      `${COMMENT_MARKER} Consecutivo (dentro del rango de la resolución)`
    )
    expect(JSON.parse(stripComments(DOCUMENTED_INVOICE_EXAMPLE)).number).toBe(994899975)
    expect(JSON.parse(stripComments(DOCUMENTED_CREDIT_NOTE_EXAMPLE)).type_document_id).toBe(4)
  })
})
