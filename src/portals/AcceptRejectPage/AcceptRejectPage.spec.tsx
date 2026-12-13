import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { AcceptRejectPage } from './AcceptRejectPage'
import { toWire } from '../../api-client'

function renderPage(reply: FakeReply): FakeServer {
  const server = installFakeServer({ 'POST /api/accept-reject-document': reply })
  renderRoute(
    <AcceptRejectPage />,
    '/accept-reject-document/900/800/SETP/990000001/2026-12-11',
    '/accept-reject-document/:nit/:customer/:prefix/:number/:date'
  )
  return server
}

describe('AcceptRejectPage', () => {
  it('sends the receipt acknowledgement and shows the DIAN result', async () => {
    const server = renderPage({ body: { success: true, message: 'Procesado Correctamente.' } })

    await userEvent.click(
      screen.getByRole('button', { name: 'Acuse de recibo de Factura Electrónica de Venta' })
    )

    expect(
      await screen.findByRole('heading', { name: 'Resultado del Evento: Procesado Correctamente.' })
    ).toBeInTheDocument()
    const body = lastRequestBody(server) as FormData
    expect(Object.fromEntries(body)).toEqual(
      toWire({
        companyIdnumber: '900',
        customerIdnumber: '800',
        prefix: 'SETP',
        docnumber: '990000001',
        issuedate: '2026-12-11',
        eventcode: '1',
      })
    )
  })

  it('rejects the invoice with the chosen reason and shows the detail', async () => {
    const server = renderPage({
      body: { success: false, message: 'Rechazo fallido', detail: 'Regla 90' },
    })

    await userEvent.click(screen.getByRole('radio', { name: 'Servicio no prestado.' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Rechazo/Reclamo de la Factura Electrónica de Venta' })
    )

    expect(await screen.findByRole('status')).toHaveTextContent('Regla 90')
    expect((lastRequestBody(server) as FormData).get('rejection_id')).toBe('4')
    expect((lastRequestBody(server) as FormData).get('eventcode')).toBe('2')
  })

  it('reports errors', async () => {
    renderPage({
      status: 404,
      body: {
        message:
          'No se encontró el archivo XML adjunto ni el CUFE del documento para enviar el evento.',
      },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Aceptación Expresa' }))

    expect(await screen.findByRole('heading', { name: 'Error' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No se encontró el archivo XML adjunto')
  })
})
