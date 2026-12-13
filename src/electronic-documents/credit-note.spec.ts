import { buildCreditNote, colombianDateTime } from './credit-note'
import type { IssuedDocument } from './types'
import { toWire } from '../api-client'

const DOCUMENT: IssuedDocument = {
  id: 1,
  companyNit: '900123456',
  prefix: 'SETP',
  number: '990000204',
  dateIssue: '2026-12-11 12:37:50',
  ambientId: 2,
  isValid: true,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  client: null,
  totalTax: 19,
  subtotal: 100,
  total: 119,
  xml: 'a.xml',
  pdf: 'a.pdf',
  cufe: 'cufe-204',
  responseDian: null,
  requestApi: toWire({
    sendmail: true,
    headNote: 'h',
    customer: toWire({ identificationNumber: '1' }),
    invoiceLines: [
      toWire({ unitMeasureId: 70, invoicedQuantity: '1', description: 'x', code: 'c', notes: 'n' }),
      toWire({ unitMeasureId: 70 }),
    ],
  }),
} as unknown as IssuedDocument

describe('colombianDateTime', () => {
  it('shifts UTC to Colombian time', () => {
    expect(colombianDateTime(new Date('2026-12-11T03:04:05Z'))).toEqual({
      date: '2026-12-10',
      time: '22:04:05',
    })
  })
})

describe('buildCreditNote', () => {
  it('references the cancelled invoice and copies its lines', () => {
    const note = buildCreditNote(
      DOCUMENT,
      { prefix: 'NC', resolutionNumber: '1', number: 7 },
      new Date('2026-12-11T17:00:00Z')
    )

    expect(note).toMatchObject(
      toWire({
        billingReference: toWire({
          number: 'SETP990000204',
          uuid: 'cufe-204',
          issueDate: '2026-12-11',
        }),
        resolutionNumber: '1',
        prefix: 'NC',
        number: 7,
        typeDocumentId: 4,
        date: '2026-12-11',
        time: '12:00:00',
        sendmail: true,
        sendmailtome: false,
        headNote: 'h',
        footNote: '',
        customer: toWire({ identificationNumber: '1' }),
      })
    )
    expect(note.credit_note_lines).toEqual([
      expect.objectContaining({ description: 'x', notes: 'n', code: 'c' }),
      expect.objectContaining({ notes: '' }),
    ])
  })

  it('tolerates documents without stored request', () => {
    const note = buildCreditNote(
      { ...DOCUMENT, requestApi: null },
      { prefix: 'NC', resolutionNumber: '1', number: 1 },
      new Date()
    )

    expect(note).toMatchObject(toWire({ sendmail: false, headNote: '', creditNoteLines: [] }))
  })
})
