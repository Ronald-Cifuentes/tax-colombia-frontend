import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { notices } from '../../notifications'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { CompaniesPage } from './CompaniesPage'
import { toWire } from '../../api-client'

const COMPANY_TOKEN = crypto.randomUUID()
const OTHER_TOKEN = crypto.randomUUID()

const COMPANY = toWire({
  id: 1,
  identificationNumber: '900123456',
  dv: '8',
  totalDocuments: 1,
  user: toWire({ name: 'ORACLE TEST SAS', email: 'oracle@example.com', apiToken: COMPANY_TOKEN }),
  typeDocumentIdentificationId: 6,
  typeRegimeId: 1,
  typeLiabilityId: 14,
  municipalityId: 820,
  merchantRegistration: '0000000-00',
  address: 'CALLE 1 # 2-3',
  phone: '3001234567',
  certificate: null,
})

const OTHER = toWire({
  ...COMPANY,
  id: 2,
  identificationNumber: '800197268',
  dv: '4',
  totalDocuments: 0,
  user: toWire({ name: 'ACME LTDA', email: 'ventas@acme.example', apiToken: OTHER_TOKEN }),
})

const CATALOGS = toWire({
  typeDocumentIdentifications: [{ id: 6, name: 'NIT' }],
  typeRegimes: [{ id: 1, name: 'Responsable de IVA' }],
  typeLiabilities: [{ id: 14, name: 'No aplica - Otros' }],
  municipalities: [{ id: 820, name: 'Bogotá, D.C.' }],
})

function renderPage(routes: Record<string, FakeRoute> = {}): ReturnType<typeof memoryLocation> {
  installFakeServer({
    'GET /admin-api/companies': {
      body: toWire({ canCreateCompanies: true, companies: [COMPANY, OTHER] }),
    },
    'GET /admin-api/catalogs': { body: CATALOGS },
    ...routes,
  })
  const location = memoryLocation({ path: '/home', record: true })
  render(
    <Router hook={location.hook}>
      <CompaniesPage />
    </Router>
  )
  return location
}

function rows(): HTMLElement[] {
  return within(screen.getByRole('table')).getAllByRole('row').slice(1, -1)
}

describe('CompaniesPage', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
    })
  })

  it('lists every company with its documents and user', async () => {
    renderPage()

    expect(await screen.findByRole('cell', { name: '900123456-8' })).toBeInTheDocument()
    expect(rows()).toHaveLength(2)
    expect(within(rows()[0]).getByRole('cell', { name: 'oracle@example.com' })).toBeInTheDocument()
    expect(screen.getByText('Cantidad de empresas registradas: 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Listado de Empresas' })).toBeInTheDocument()
  })

  it('offers the company creation only to platform administrators', async () => {
    renderPage({
      'GET /admin-api/companies': {
        body: toWire({ canCreateCompanies: false, companies: [COMPANY] }),
      },
    })

    await screen.findByRole('cell', { name: '900123456-8' })

    expect(screen.queryByRole('link', { name: 'Nueva empresa' })).not.toBeInTheDocument()
  })

  it('links platform administrators to the company creation', async () => {
    renderPage()

    expect(await screen.findByRole('link', { name: 'Nueva empresa' })).toHaveAttribute(
      'href',
      '/configuration_admin'
    )
  })

  it('filters by NIT, email and name as the user types', async () => {
    renderPage()
    await screen.findByRole('cell', { name: '900123456-8' })

    await userEvent.type(screen.getByLabelText('Búsqueda'), '800')
    expect(rows()).toHaveLength(1)

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por'), 'email')
    expect(rows()).toHaveLength(0)

    await userEvent.clear(screen.getByLabelText('Búsqueda'))
    await userEvent.type(screen.getByLabelText('Búsqueda'), 'acme')
    expect(rows()).toHaveLength(1)

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por'), 'name')
    expect(within(rows()[0]).getByRole('cell', { name: 'ACME LTDA' })).toBeInTheDocument()
  })

  it('explains why the companies could not be loaded', async () => {
    renderPage({
      'GET /admin-api/companies': { status: 500, body: { message: 'Base de datos caída' } },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible cargar la información: Base de datos caída'
    )
    expect(screen.getByText('Cantidad de empresas registradas: 0')).toBeInTheDocument()
  })

  it('opens the editor from the row actions and reloads the list after saving', async () => {
    const companies = jest
      .fn()
      .mockReturnValueOnce({ body: toWire({ canCreateCompanies: true, companies: [COMPANY] }) })
      .mockReturnValueOnce({
        body: toWire({ canCreateCompanies: true, companies: [{ ...COMPANY, phone: '1234' }] }),
      })
    renderPage({
      'GET /admin-api/companies': companies,
      'PUT /admin-api/companies/1': {
        body: { success: true, message: 'Empresa actualizada exitosamente.' },
      },
    })
    await userEvent.click(
      await screen.findByRole('button', { name: 'Acciones de ORACLE TEST SAS' })
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Editar Empresa' }))

    await userEvent.click(screen.getByRole('button', { name: 'Guardar Información' }))

    await waitFor(() => expect(companies).toHaveBeenCalledTimes(2))
    expect(notices.value.map(notice => notice.text)).toEqual(['Empresa actualizada exitosamente.'])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the editor without saving', async () => {
    renderPage()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Acciones de ORACLE TEST SAS' })
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Editar Empresa' }))

    await userEvent.click(
      within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Cerrar' })[1]
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
