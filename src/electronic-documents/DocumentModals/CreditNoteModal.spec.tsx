import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import type { IssuedDocument } from '../types'
import { CreditNoteModal } from './CreditNoteModal'
import { toWire } from '../../api-client'

const DOCUMENT = {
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
  requestApi: null,
} as IssuedDocument

const RESOLUTION = {
  id: 3,
  typeDocumentId: 4,
  typeDocumentName: 'Nota Crédito',
  typeDocumentCode: '91',
  prefix: 'NC',
  resolution: '1',
  resolutionDate: null,
  technicalKey: null,
  from: 1,
  to: 1000,
  dateFrom: '2019-01-19',
  dateTo: '2030-01-19',
  environmentId: 2,
}

const ACCEPTED = {
  ResponseDian: {
    Envelope: { Body: { SendBillSyncResponse: { SendBillSyncResult: { StatusCode: '00' } } } },
  },
}

function renderModal(reply: FakeReply): {
  server: FakeServer
  onClose: jest.Mock
  onChanged: jest.Mock
} {
  const handlers = { onClose: jest.fn(), onChanged: jest.fn() }
  const server = installFakeServer({
    'POST /api/ubl2.1/next-consecutive': { body: { number: 9 } },
    'POST /api/ubl2.1/credit-note': reply,
  })
  render(
    <CreditNoteModal
      company={COMPANY_PROFILE}
      document={DOCUMENT}
      resolutions={[
        RESOLUTION,
        {
          ...RESOLUTION,
          id: 4,
          prefix: 'NC2',
          resolution: null,
          typeDocumentName: '',
          dateFrom: null,
          from: null,
          to: null,
        },
      ]}
      {...handlers}
    />
  )
  return { ...handlers, server }
}

describe('CreditNoteModal', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('lists the credit note resolutions', async () => {
    const { onClose, onChanged } = renderModal({ body: ACCEPTED })

    expect(
      screen.getByRole('dialog', { name: 'Seleccionar Resolución para Nota de Crédito' })
    ).toBeInTheDocument()
    expect(screen.getByText('Sin número de resolución')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /NC Nota Crédito/ })).toHaveTextContent(
      '2019-01-19 - 2030-01-19'
    )
    await userEvent.click(screen.getByRole('button', { name: /Cancelar/ }))
    expect(onClose).toHaveBeenCalled()
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('issues the credit note against the chosen resolution', async () => {
    const { onChanged, server } = renderModal({ body: ACCEPTED })

    await userEvent.click(screen.getByRole('button', { name: /NC Nota Crédito/ }))

    expect(await screen.findByText('¡Nota de crédito creada exitosamente!')).toBeInTheDocument()
    expect(lastRequestBody(server)).toMatchObject(
      toWire({ prefix: 'NC', number: 9, resolutionNumber: '1' })
    )
    expect(notices.value.map(notice => notice.text)).toEqual([
      'Nota de crédito creada exitosamente',
    ])
    await userEvent.click(screen.getAllByRole('button', { name: /Cerrar/ })[1])
    expect(onChanged).toHaveBeenCalled()
  })

  it('shows the DIAN rejection', async () => {
    const { onChanged } = renderModal({
      body: {
        ResponseDian: {
          Envelope: {
            Body: {
              SendBillSyncResponse: {
                SendBillSyncResult: { StatusCode: '99', ErrorMessage: { string: 'Regla 90' } },
              },
            },
          },
        },
      },
    })

    await userEvent.click(screen.getByRole('button', { name: /NC2/ }))

    expect(await screen.findByText('Regla 90')).toBeInTheDocument()
    expect(screen.getByText('Error al crear la nota de crédito')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: /Cerrar/ })[1])
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('falls back to an unknown error when DIAN gives no reason', async () => {
    renderModal({ body: {} })

    await userEvent.click(screen.getByRole('button', { name: /NC Nota Crédito/ }))

    expect(await screen.findByText('Error desconocido')).toBeInTheDocument()
  })

  it('reports connection failures', async () => {
    renderModal({ status: 500, body: { message: 'Caído' } })

    await userEvent.click(screen.getByRole('button', { name: /NC Nota Crédito/ }))

    expect(await screen.findByText('Error al procesar la nota de crédito')).toBeInTheDocument()
    await waitFor(() =>
      expect(notices.value.map(notice => notice.text)).toEqual([
        'Error al procesar la nota de crédito: Caído',
      ])
    )
  })

  it('describes non error failures', async () => {
    renderModal({})
    globalThis.fetch = jest.fn().mockRejectedValue('offline')

    await userEvent.click(screen.getByRole('button', { name: /NC Nota Crédito/ }))

    expect(await screen.findByText('offline')).toBeInTheDocument()
  })
})
