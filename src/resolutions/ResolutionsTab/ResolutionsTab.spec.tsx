import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import {
  COMPANY_PROFILE,
  PRODUCTION_URL,
  RESOLUTION_PAYLOAD,
  TYPE_DOCUMENTS,
} from '../../testing/fixtures'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { ResolutionsTab } from './ResolutionsTab'
import { toWire } from '../../api-client'

function renderTab(
  scope: 'invoice' | 'support',
  company = COMPANY_PROFILE,
  routes: Record<string, FakeRoute> = {}
): void {
  installFakeServer({
    'GET /admin-api/companies/900123456/resolutions': {
      body: toWire({
        data: [
          RESOLUTION_PAYLOAD,
          toWire({
            ...RESOLUTION_PAYLOAD,
            id: 9,
            prefix: 'PROD',
            typeEnvironmentId: 1,
            dateFrom: null,
            dateTo: null,
            from: null,
            to: null,
          }),
        ],
        currentPage: 1,
        lastPage: 1,
      }),
    },
    'GET /admin-api/catalogs': { body: toWire({ typeDocuments: TYPE_DOCUMENTS }) },
    ...routes,
  })
  render(<ResolutionsTab company={company} scope={scope} />)
}

describe('ResolutionsTab', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('separates habilitation and production resolutions', async () => {
    renderTab('invoice')

    expect(await screen.findByRole('cell', { name: 'SETP' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2019-01-19 → 2030-01-19' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Producción/ }))
    expect(screen.getByRole('cell', { name: 'PROD' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '→' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '-' })).toBeInTheDocument()
    expect(
      screen.getByText(/Solo se pueden crear en el ambiente actual de la empresa \(Habilitación\)/)
    ).toBeInTheDocument()
  })

  it('creates resolutions only in the current company environment', async () => {
    renderTab(
      'support',
      {
        ...COMPANY_PROFILE,
        environments: {
          ...COMPANY_PROFILE.environments,
          invoice: { environmentId: 1, softwareUrl: PRODUCTION_URL, software: null },
        },
      },
      {
        'POST /admin-api/companies/900123456/resolutions': { body: {} },
        'PUT /admin-api/companies/900123456/resolutions/9': { body: { message: 'editada' } },
      }
    )
    await screen.findByRole('cell', { name: 'SETP' })

    expect(screen.queryByRole('button', { name: 'Nueva resolución' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Producción/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Nueva resolución' }))
    const dialog = screen.getByRole('dialog', { name: 'Nueva Resolución (Producción)' })
    expect(within(dialog).getByLabelText('Clave Técnica')).toHaveAttribute('readonly')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Nueva resolución' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Guardar' })
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await userEvent.click(await screen.findByRole('button', { name: 'Editar la resolución PROD' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' })
    )
    await userEvent.click(screen.getByRole('button', { name: 'Editar la resolución PROD' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Actualizar' })
    )
    await waitFor(() => expect(notices.value.map(notice => notice.text)).toContain('editada'))
  })

  it('says when an environment has no resolutions', async () => {
    renderTab('invoice', COMPANY_PROFILE, {
      'GET /admin-api/companies/900123456/resolutions': {
        body: toWire({ data: [], currentPage: 1, lastPage: 1 }),
      },
      'GET /admin-api/catalogs': { status: 500, body: {} },
    })

    expect(await screen.findByText('No hay resoluciones en Habilitación.')).toBeInTheDocument()
  })
})
