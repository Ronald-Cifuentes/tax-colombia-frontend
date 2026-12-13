import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { IssuedDocument } from '../types'
import { DocumentRow } from './DocumentRow'

const DOCUMENT = {
  id: 7,
  companyNit: '900123456',
  prefix: 'SETP',
  number: '1',
  dateIssue: '2026-12-11',
  ambientId: 2,
  isValid: false,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  client: null,
  totalTax: 19,
  subtotal: 100,
  total: 119,
  xml: 'a.xml',
  pdf: 'a.pdf',
  cufe: 'c',
  responseDian: { ok: true },
  requestApi: null,
} as IssuedDocument

function renderRow(onOpen = jest.fn(), canCreditNote = true): jest.Mock {
  render(
    <table>
      <tbody>
        <DocumentRow
          document={DOCUMENT}
          position={3}
          canCreditNote={canCreditNote}
          onOpen={onOpen}
        />
      </tbody>
    </table>
  )
  return onOpen
}

describe('DocumentRow', () => {
  it('opens every DIAN dialog of the document', async () => {
    const onOpen = renderRow()

    await userEvent.click(screen.getByRole('button', { name: 'Respuesta DIAN' }))
    await userEvent.click(screen.getByRole('button', { name: 'Ver CUFE' }))
    await userEvent.click(screen.getByRole('button', { name: 'Consultar Xml' }))
    await userEvent.click(screen.getByRole('button', { name: 'ESTADO' }))
    await userEvent.click(screen.getByRole('button', { name: 'Nota de crédito' }))

    expect(onOpen.mock.calls.map(([dialog]) => dialog.kind)).toEqual([
      'response',
      'cufe',
      'xml',
      'state',
      'credit-note',
    ])
    expect(screen.getByRole('cell', { name: '3' })).toBeInTheDocument()
  })

  it('hides the credit note action when not allowed', () => {
    renderRow(jest.fn(), false)

    expect(screen.queryByRole('button', { name: 'Nota de crédito' })).not.toBeInTheDocument()
  })
})
