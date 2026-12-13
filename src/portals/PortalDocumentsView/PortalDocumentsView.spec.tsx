import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../../api-client'
import { notices } from '../../notifications'
import { installFakeServer, lastRequestBody, type FakeRoute } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import { OWNER_SEARCH_FIELDS } from '../consts'
import type { PortalDocumentPage, PortalSearchQuery } from '../types'
import { PortalDocumentsView } from './PortalDocumentsView'

const DOCUMENT = {
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  dateIssue: '2026-12-11 10:15:30',
  companyNit: '900123456',
  customer: '900765432',
  prefix: 'SETP',
  number: '990000001',
  xml: 'a.xml',
  pdf: 'a.pdf',
  tacitlyAccepted: false,
}

const PAGE: PortalDocumentPage = { documents: [DOCUMENT], currentPage: 1, lastPage: 2 }

const texts = (): string[] => notices.value.map(notice => notice.text)

function renderView(
  load: (query: PortalSearchQuery) => Promise<PortalDocumentPage>,
  routes: Record<string, FakeRoute> = {},
  companyNit?: string
): RoutedRender {
  installFakeServer(routes)
  return renderRoute(
    <PortalDocumentsView
      title='Documentos enviados por todas las empresas.'
      columns='seller'
      fields={OWNER_SEARCH_FIELDS}
      loginHref='/ownerapilogin'
      companyNit={companyNit}
      load={load}
    />,
    '/okownerlogin?searchfield=7&searchvalue=900',
    '/okownerlogin'
  )
}

describe('PortalDocumentsView', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('loads the searched page and navigates through search and pages', async () => {
    const load = jest.fn().mockResolvedValue(PAGE)
    const { location } = renderView(load)

    expect(await screen.findByText('Factura de Venta Nacional')).toBeInTheDocument()
    expect(load).toHaveBeenCalledWith({ field: '7', value: '900', page: 1 })
    await userEvent.click(screen.getByRole('button', { name: '2' }))
    expect(currentPath(location)).toBe('/okownerlogin?searchfield=7&searchvalue=900&page=2')
    await userEvent.selectOptions(await screen.findByRole('combobox'), '9')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(currentPath(location)).toBe('/okownerlogin?searchfield=9&searchvalue=900')
  })

  it('says when there is nothing to show', async () => {
    renderView(jest.fn().mockResolvedValue({ documents: [], currentPage: 1, lastPage: 1 }))

    expect(await screen.findByText('No hay documentos para mostrar.')).toBeInTheDocument()
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
  })

  it('returns to the login page when the portal session expired', async () => {
    const { location } = renderView(jest.fn().mockRejectedValue(new ApiError(401, {})))

    await waitFor(() => expect(currentPath(location)).toBe('/ownerapilogin'))
  })

  it('reports other loading failures', async () => {
    renderView(jest.fn().mockRejectedValue(new ApiError(500, { message: 'Caído' })))

    expect(await screen.findByRole('alert')).toHaveTextContent('Caído')
  })

  it('e-mails a document and records tacit acceptances', async () => {
    const load = jest.fn().mockResolvedValue(PAGE)
    let server = installFakeServer({})
    renderView(
      load,
      {
        'POST /api/send-email-customer': { body: { success: true, message: 'Correo enviado' } },
        'POST /api/accept-reject-document': {
          body: { success: true, message: 'Evento registrado' },
        },
      },
      '800'
    )
    server = globalThis.fetch as typeof server
    await screen.findByText('Factura de Venta Nacional')

    await userEvent.click(screen.getByRole('button', { name: /Enviar por correo/ }))
    await waitFor(() => expect(texts()).toEqual(['Correo enviado']))
    expect((lastRequestBody(server) as FormData).get('company_idnumber')).toBe('800')
    await userEvent.click(screen.getByRole('button', { name: 'Aceptacion Tacita' }))
    await waitFor(() => expect(texts()).toContain('Evento registrado'))
    expect((lastRequestBody(server) as FormData).get('eventcode')).toBe('5')
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
  })

  it('reports failed e-mails and events', async () => {
    renderView(jest.fn().mockResolvedValue(PAGE), {
      'POST /api/send-email-customer': { body: { success: false, message: 'Sin correo' } },
      'POST /api/accept-reject-document': { body: { success: false, message: 'Rechazado' } },
    })
    await screen.findByText('Factura de Venta Nacional')

    await userEvent.click(screen.getByRole('button', { name: /Enviar por correo/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Aceptacion Tacita' }))
    await waitFor(() => expect(texts()).toEqual(['Sin correo', 'Rechazado']))
    expect(notices.value.every(notice => notice.tone === 'error')).toBe(true)

    installFakeServer({
      'POST /api/send-email-customer': { status: 500, body: { message: 'SMTP' } },
      'POST /api/accept-reject-document': { status: 500, body: {} },
    })
    notices.value = []
    await userEvent.click(screen.getByRole('button', { name: /Enviar por correo/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Aceptacion Tacita' }))
    await waitFor(() => expect(texts()).toEqual(['SMTP', 'Error interno del servidor']))
    await act(async () => undefined)
  })
})
