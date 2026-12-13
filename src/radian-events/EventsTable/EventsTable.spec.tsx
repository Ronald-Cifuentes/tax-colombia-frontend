import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RECEIVED_PAYLOAD } from '../../testing/fixtures'
import {
  installFakeServer,
  lastRequestBody,
  type FakeRoute,
  type FakeServer,
} from '../../testing/http'
import { toReceivedPage } from '../adapters/events-api'
import type { ReceivedDocumentPage } from '../types'
import { EventsTable } from './EventsTable'
import { toWire } from '../../api-client'

const PAGE = toReceivedPage(
  toWire({
    data: [
      RECEIVED_PAYLOAD,
      toWire({
        ...RECEIVED_PAYLOAD,
        id: 2,
        number: 'FEPV2',
        acuRecibo: 1,
        recBienes: 1,
        aceptacion: 1,
        rechazo: 1,
      }),
      toWire({ ...RECEIVED_PAYLOAD, id: 3, number: 'NC1', typeDocumentId: 4 }),
    ],
    currentPage: 1,
    lastPage: 2,
    total: 3,
  })
)

function renderTable(
  routes: Record<string, FakeRoute> = {},
  page: ReceivedDocumentPage = PAGE
): { server: FakeServer; onPage: jest.Mock; onChanged: jest.Mock } {
  const handlers = { onPage: jest.fn(), onChanged: jest.fn() }
  const server = installFakeServer(routes)
  render(
    <EventsTable
      page={page}
      customerNit='900123456'
      emptyMessage='Nada'
      search={<p>buscador</p>}
      {...handlers}
    />
  )
  return { ...handlers, server }
}

describe('EventsTable', () => {
  beforeEach(() => {
    window.URL.createObjectURL = jest.fn(() => 'blob:x')
    window.URL.revokeObjectURL = jest.fn()
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
  })

  afterEach(() => jest.restoreAllMocks())

  it('lists received documents with their event state', async () => {
    const { onPage } = renderTable()

    expect(screen.getByText('buscador')).toBeInTheDocument()
    expect(screen.getAllByRole('cell', { name: '119,000.00' })).toHaveLength(3)
    expect(screen.getAllByLabelText('Sin eventos', { selector: 'svg' })).toHaveLength(2)
    expect(screen.getAllByLabelText('Evento registrado')).toHaveLength(4)
    expect(screen.getAllByRole('button', { name: /Documento electrónico/ })).toHaveLength(4)
    await userEvent.click(screen.getByRole('button', { name: '2' }))
    expect(onPage).toHaveBeenCalledWith(2)
  })

  it('shows the empty message', () => {
    renderTable({}, { documents: [], currentPage: 1, lastPage: 1, total: 0 })

    expect(screen.getByText('Nada')).toBeInTheDocument()
    expect(screen.queryByText('buscador')).not.toBeInTheDocument()
  })

  it('sends an event and refreshes the list shortly after', async () => {
    jest.useFakeTimers({ advanceTimers: true })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    const { onChanged, server } = renderTable({
      'POST /api/accept-reject-document': { body: { success: true, message: 'Evento enviado' } },
    })

    await user.click(
      screen.getAllByRole('button', { name: /manifiesta que ha recibido la factura/ })[0]
    )

    expect(await screen.findByText('Evento enviado')).toBeInTheDocument()
    expect((lastRequestBody(server) as FormData).get('eventcode')).toBe('1')
    act(() => {
      jest.advanceTimersByTime(2000)
    })
    expect(onChanged).toHaveBeenCalled()
    jest.useRealTimers()
  })

  it('rejects with the chosen reason and reports DIAN failures', async () => {
    const { server, onChanged } = renderTable({
      'POST /api/accept-reject-document': {
        body: { success: false, message: 'Rechazado por DIAN', detail: 'Regla 90' },
      },
    })

    await userEvent.click(screen.getAllByRole('button', { name: /no acepta el documento/ })[0])
    expect(
      screen.getByRole('dialog', { name: 'Motivo de Rechazo Factura FEPV1234' })
    ).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Cerrar' })[1])
    await userEvent.click(screen.getAllByRole('button', { name: /no acepta el documento/ })[0])
    await userEvent.click(screen.getAllByRole('radio')[2])
    await userEvent.click(screen.getByRole('button', { name: /Enviar/ }))

    expect(await screen.findByText('Rechazado por DIAN - Regla 90')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByText('Rechazado por DIAN - Regla 90')).not.toBeInTheDocument()
    expect((lastRequestBody(server) as FormData).get('rejection_id')).toBe('3')
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('falls back to generic messages', async () => {
    renderTable({ 'POST /api/accept-reject-document': { body: { success: false, message: '' } } })

    await userEvent.click(screen.getAllByRole('button', { name: /acepta expresamente/ })[0])
    expect(await screen.findByText('Error al procesar el evento.')).toBeInTheDocument()

    installFakeServer({
      'POST /api/accept-reject-document': { status: 500, body: { message: 'Caído' } },
    })
    await userEvent.click(screen.getAllByRole('button', { name: /recibo de los bienes/ })[0])
    expect(
      await screen.findByText('Error de conexión al enviar el evento: Caído')
    ).toBeInTheDocument()
  })

  it('downloads attachments and reports missing files', async () => {
    renderTable({
      'GET /api/receivedfile/900123456/attached.xml': {
        body: new Blob(['<x/>'], { type: 'application/xml' }),
      },
      'GET /api/receivedfile/900123456/document.pdf': { status: 404, body: {} },
    })

    await userEvent.click(
      screen.getByRole('button', { name: 'Descargar AttachedDocument FEPV1234' })
    )
    await waitFor(() => expect(window.URL.createObjectURL).toHaveBeenCalled())
    await userEvent.click(screen.getByRole('button', { name: 'Descargar PDF FEPV1234' }))
    expect(await screen.findByText('El archivo solicitado no fue encontrado.')).toBeInTheDocument()
  })
})
