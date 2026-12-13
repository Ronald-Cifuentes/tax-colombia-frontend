import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  DOCUMENT_PAYLOAD,
  PROFILE_PAYLOAD,
  RECEIVED_PAYLOAD,
  TYPE_DOCUMENTS,
} from '../../testing/fixtures'
import { installFakeServer, type FakeReply, type FakeRoute } from '../../testing/http'
import { renderRoute, type RoutedRender } from '../../testing/routing'
import type { MainTab } from './types'
import { ProductionPage } from './ProductionPage'
import { toWire } from '../../api-client'

const page = (data: unknown[]): FakeReply => ({
  body: toWire({ data, currentPage: 1, lastPage: 1, total: data.length }),
})

function renderPage(family?: MainTab, routes: Record<string, FakeRoute> = {}): RoutedRender {
  installFakeServer({
    'GET /admin-api/companies/900123456': { body: PROFILE_PAYLOAD },
    'GET /admin-api/companies/900123456/documents': page([DOCUMENT_PAYLOAD]),
    'GET /admin-api/catalogs': { body: toWire({ typeDocuments: TYPE_DOCUMENTS }) },
    'GET /admin-api/companies/900123456/resolutions': page([]),
    'GET /admin-api/companies/900123456/received-documents': page([RECEIVED_PAYLOAD]),
    ...routes,
  })
  return renderRoute(
    <ProductionPage family={family} />,
    '/companies/900123456/production',
    '/companies/:nit/production'
  )
}

describe('ProductionPage', () => {
  beforeEach(() => localStorage.clear())

  it('opens on the invoice list with every document family tab', async () => {
    renderPage()

    expect(screen.getByText('Cargando información...', { selector: 'div' })).toBeInTheDocument()
    expect(
      (await screen.findAllByRole('heading', { name: 'ORACLE TEST SAS - 900123456' }))[0]
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Factura electrónica/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByRole('tab', { name: /Nómina electrónica/ })).toBeDisabled()
    expect(await screen.findByText('SETP990000204')).toBeInTheDocument()
  })

  it('switches family with a short loader and remembers the choice', async () => {
    jest.useFakeTimers({ advanceTimers: true })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    renderPage()
    await screen.findAllByRole('heading', { name: 'ORACLE TEST SAS - 900123456' })

    await user.click(screen.getByRole('tab', { name: /Eventos RADIAN/ }))

    expect(screen.getByText('Cargando información...', { selector: 'div' })).toBeInTheDocument()
    act(() => {
      jest.advanceTimersByTime(700)
    })
    expect(
      screen.queryByText('Cargando información...', { selector: 'div' })
    ).not.toBeInTheDocument()
    expect(localStorage.getItem('app-productiontab')).toBe('event')
    expect(screen.queryByRole('tab', { name: /Resoluciones/ })).not.toBeInTheDocument()
    expect(await screen.findByText('FEPV1234')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Paso a Producción/ }))
    expect(screen.getByLabelText('Estado del Ambiente:')).toBeInTheDocument()
    jest.useRealTimers()
  })

  it('restores the remembered family and shows its wizard and resolutions', async () => {
    localStorage.setItem('app-productiontab', 'support')
    renderPage()

    expect(await screen.findByText('Documento Soporte', { selector: 'span' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Paso a Producción/ }))
    expect(screen.getByRole('button', { name: 'Crear Software' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Resoluciones/ }))
    expect(screen.getByRole('tab', { name: /Resoluciones/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  it('ignores unknown remembered families', async () => {
    localStorage.setItem('app-productiontab', 'payroll')
    renderPage()

    expect(await screen.findByText('Factura Electrónica', { selector: 'span' })).toBeInTheDocument()
  })

  it('pins a family without the family tabs', async () => {
    renderPage('event')

    expect(await screen.findByText('Eventos RADIAN', { selector: 'span' })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: /Factura electrónica/ })).not.toBeInTheDocument()
  })

  it('reports companies that cannot be loaded', async () => {
    renderPage(undefined, {
      'GET /admin-api/companies/900123456': { status: 404, body: { message: 'No existe' } },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent('No existe')
  })
  it('needs a company in the address', async () => {
    installFakeServer({})
    renderRoute(<ProductionPage />, '/production', '/production')

    expect(await screen.findByRole('alert')).toHaveTextContent('GET /admin-api/companies/')
  })
})
