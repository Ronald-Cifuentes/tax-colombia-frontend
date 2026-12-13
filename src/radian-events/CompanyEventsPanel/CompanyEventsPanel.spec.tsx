import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { COMPANY_PROFILE, RECEIVED_PAYLOAD } from '../../testing/fixtures'
import { installFakeServer, type FakeRoute, type FakeServer } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import { CompanyEventsPanel } from './CompanyEventsPanel'
import { toWire } from '../../api-client'

const LIST = 'GET /admin-api/companies/900123456/received-documents'

function renderPanel(
  route: FakeRoute,
  path = '/company/900123456/events'
): RoutedRender & { server: FakeServer } {
  const server = installFakeServer({ [LIST]: route })
  const rendered = renderRoute(
    <CompanyEventsPanel company={COMPANY_PROFILE} />,
    path,
    '/company/:nit/events'
  )
  return { ...rendered, server }
}

describe('CompanyEventsPanel', () => {
  it('lists the received documents and filters them through the address', async () => {
    const { location, server } = renderPanel({
      body: toWire({ data: [RECEIVED_PAYLOAD], currentPage: 1, lastPage: 2, total: 2 }),
    })

    expect(screen.getByRole('heading', { name: 'ORACLE TEST SAS - 900123456' })).toBeInTheDocument()
    expect(await screen.findByText('FEPV1234')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Valor a buscar'), 'FEPV')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(currentPath(location)).toBe(
      '/company/900123456/events?event_search_field=number&event_search=FEPV'
    )
    await userEvent.click(await screen.findByRole('button', { name: '2' }))
    expect(currentPath(location)).toContain('event_page=2')
    await waitFor(() => expect(server.mock.calls.length).toBeGreaterThan(2))
  })

  it('explains when a search finds nothing and clears it', async () => {
    const { location } = renderPanel(
      { body: toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }) },
      '/company/900123456/events?event_search_field=date&event_search=2026-01-01&event_search_to=2026-02-01&event_page=2'
    )

    expect(
      await screen.findByText(
        'No se encontraron documentos que coincidan con "2026-01-01 a 2026-02-01".'
      )
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Limpiar/ }))
    expect(currentPath(location)).toBe('/company/900123456/events?event_search_field=date')
  })

  it('says when there is nothing received yet', async () => {
    renderPanel(
      { body: toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }) },
      '/company/900123456/events?event_search_field=date&event_search_to=2026-02-01'
    )

    expect(
      await screen.findByText('No se encontraron documentos que coincidan con "2026-02-01".')
    ).toBeInTheDocument()
  })

  it('shows the plain empty state', async () => {
    renderPanel({ body: toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }) })

    expect(await screen.findByText('No hay documentos para mostrar.')).toBeInTheDocument()
  })
})
