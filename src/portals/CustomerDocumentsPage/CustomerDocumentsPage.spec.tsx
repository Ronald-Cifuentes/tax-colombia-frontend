import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import { CustomerDocumentsPage } from './CustomerDocumentsPage'
import { toWire } from '../../api-client'

const ROW = toWire({
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  dateIssue: '2026-12-11',
  identificationNumber: '900',
  customer: '800',
  prefix: 'SETP',
  number: '1',
  xml: 'a.xml',
  pdf: 'a.pdf',
})

function renderPage(
  routes: Record<string, FakeRoute>,
  path = '/okcustomerlogin/900/800',
  pattern = '/okcustomerlogin/:nit/:customer'
): RoutedRender {
  installFakeServer(routes)
  return renderRoute(<CustomerDocumentsPage />, path, pattern)
}

describe('CustomerDocumentsPage', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('lists the acquirer documents and e-mails them', async () => {
    renderPage({
      'GET /admin-api/portals/customers/900/800/documents': { body: { data: [ROW] } },
      'POST /api/send-email-customer': { body: { message: 'Correo enviado' } },
    })

    expect(screen.getByRole('heading', { name: 'Documentos del adquiriente' })).toBeInTheDocument()
    expect(screen.getByText('800')).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: /Enviar por correo/ }))
    await waitFor(() =>
      expect(notices.value).toMatchObject([{ tone: 'success', text: 'Correo enviado' }])
    )
  })

  it('reports e-mail failures', async () => {
    renderPage({
      'GET /admin-api/portals/customers/900/800/documents': { body: { data: [ROW] } },
      'POST /api/send-email-customer': { body: { success: false, message: 'Sin correo' } },
    })

    await userEvent.click(await screen.findByRole('button', { name: /Enviar por correo/ }))
    await waitFor(() =>
      expect(notices.value).toMatchObject([{ tone: 'error', text: 'Sin correo' }])
    )
    installFakeServer({ 'POST /api/send-email-customer': { status: 500, body: {} } })
    await userEvent.click(screen.getByRole('button', { name: /Enviar por correo/ }))
    await waitFor(() =>
      expect(notices.value.map(notice => notice.text)).toContain('Error interno del servidor')
    )
  })

  it('shows the empty state, failures and expired sessions', async () => {
    renderPage({ 'GET /admin-api/portals/customers/900/800/documents': { body: { data: [] } } })
    expect(await screen.findByText('No hay documentos para mostrar.')).toBeInTheDocument()
  })

  it('reports loading failures', async () => {
    renderPage(
      {
        'GET /admin-api/portals/customers///documents': { status: 500, body: { message: 'Caído' } },
      },
      '/okcustomerlogin',
      '/okcustomerlogin'
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('Caído')
  })

  it('returns to the login page when the session expired', async () => {
    const { location } = renderPage({
      'GET /admin-api/portals/customers/900/800/documents': { status: 401, body: {} },
    })
    await waitFor(() => expect(currentPath(location)).toBe('/customerlogin/900/800'))
  })
})
