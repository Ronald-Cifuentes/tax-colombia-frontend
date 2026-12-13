import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import { SellerEventsPage } from './SellerEventsPage'
import { toWire } from '../../api-client'

const RECEIVED = toWire({
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  dateIssue: '2026-12-10 09:30:00',
  identificationNumber: '900765432',
  dv: '6',
  nameSeller: 'CLIENTE DEMO S.A.S.',
  prefix: 'FEPV',
  number: 'FEPV1234',
  totalTax: 19000,
  total: 119000,
  xml: 'attached.xml',
  pdf: 'document.pdf',
  cufe: 'cufe',
  acuRecibo: 0,
  recBienes: 0,
  aceptacion: 0,
  rechazo: 0,
})

function renderPage(
  route: FakeRoute,
  path = '/oksellersradianevents/900',
  pattern = '/oksellersradianevents/:nit'
): RoutedRender {
  installFakeServer({
    'GET /admin-api/portals/sellers/900/received-documents': route,
    'GET /admin-api/portals/sellers//received-documents': route,
  })
  return renderRoute(<SellerEventsPage />, path, pattern)
}

describe('SellerEventsPage', () => {
  it('lists the received documents with the legacy search', async () => {
    const { location } = renderPage({
      body: toWire({ data: [RECEIVED], currentPage: 1, lastPage: 2, total: 2 }),
    })

    expect(
      screen.getByRole('heading', { name: 'Eventos RADIAN - Documentos recibidos empresa - 900.' })
    ).toBeInTheDocument()
    expect(await screen.findByText('FEPV1234')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('textbox', { name: 'Valor a buscar' }), 'FEPV')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(currentPath(location)).toBe('/oksellersradianevents/900?searchvalue=FEPV')
    await userEvent.click(await screen.findByRole('button', { name: '2' }))
    expect(currentPath(location)).toBe('/oksellersradianevents/900?searchvalue=FEPV&page=2')
  })

  it('reports failures and expired sessions', async () => {
    renderPage(
      { status: 500, body: { message: 'Caído' } },
      '/oksellersradianevents',
      '/oksellersradianevents'
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('Caído')
  })

  it('returns to the login page when the session expired', async () => {
    const { location } = renderPage({ status: 401, body: {} })
    await waitFor(() => expect(currentPath(location)).toBe('/sellerlogin/900'))
  })
})
