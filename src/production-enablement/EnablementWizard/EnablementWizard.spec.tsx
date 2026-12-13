import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { COMPANY_PROFILE, RESOLUTION_PAYLOAD, TYPE_DOCUMENTS } from '../../testing/fixtures'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import { EnablementWizard } from './EnablementWizard'
import { toWire } from '../../api-client'

const RESOLUTIONS = 'GET /admin-api/companies/900123456/resolutions'

function renderWizard(
  scope: 'invoice' | 'support',
  routes: Record<string, FakeRoute> = {}
): RoutedRender & { onCompanyChanged: jest.Mock } {
  const onCompanyChanged = jest.fn()
  installFakeServer({
    'GET /admin-api/catalogs': { body: toWire({ typeDocuments: TYPE_DOCUMENTS }) },
    [RESOLUTIONS]: { body: toWire({ data: [RESOLUTION_PAYLOAD], currentPage: 1, lastPage: 1 }) },
    ...routes,
  })
  const rendered = renderRoute(
    <EnablementWizard
      company={COMPANY_PROFILE}
      scope={scope}
      onCompanyChanged={onCompanyChanged}
    />,
    '/p',
    '/p'
  )
  return { ...rendered, onCompanyChanged }
}

const next = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

describe('EnablementWizard', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('walks the invoice enablement and returns to the production page', async () => {
    const { location, onCompanyChanged } = renderWizard('invoice', {
      'PUT /admin-api/companies/900123456/software/invoice': {
        body: { message: 'Software actualizado' },
      },
    })

    expect(
      screen.getByRole('list', { name: 'Proceso de Configuración y Consulta' })
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Software' }))
    expect(await screen.findByText('Software actualizado')).toBeInTheDocument()
    expect(onCompanyChanged).toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByText('Software actualizado')).not.toBeInTheDocument()

    await next()
    expect(
      await screen.findByText('La resolución de habilitación ya está configurada')
    ).toBeInTheDocument()
    await next()
    expect(screen.getByLabelText('Set de Pruebas DIAN')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Volver' }))
    expect(
      screen.getByText('La resolución de habilitación ya está configurada')
    ).toBeInTheDocument()
    await next()
    await next()
    expect(screen.getByRole('button', { name: 'Consultar' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar' }))

    expect(currentPath(location)).toBe('/companies/900123456/production')
  })

  it('registers the default habilitation resolution when missing', async () => {
    let stored: unknown[] = []
    renderWizard('invoice', {
      [RESOLUTIONS]: () => ({ body: toWire({ data: stored, currentPage: 1, lastPage: 1 }) }),
      'POST /admin-api/companies/900123456/resolutions': () => {
        stored = [RESOLUTION_PAYLOAD]
        return { body: { message: 'Resolución creada' } }
      },
    })

    await next()
    expect(await screen.findByText(/Los campos vienen precargados/)).toBeInTheDocument()
    expect(screen.getByDisplayValue('SETP')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(
      await screen.findByText('La resolución de habilitación ya está configurada')
    ).toBeInTheDocument()
  })

  it('mentions habilitation resolutions without number', async () => {
    renderWizard('invoice', {
      [RESOLUTIONS]: {
        body: toWire({
          data: [{ ...RESOLUTION_PAYLOAD, resolution: null }],
          currentPage: 1,
          lastPage: 1,
        }),
      },
    })

    await next()

    expect(await screen.findByText(/\(prefijo SETP, N° \)/)).toBeInTheDocument()
  })

  it('lists every validation message of a failed software update', async () => {
    renderWizard('invoice', {
      'PUT /admin-api/companies/900123456/software/invoice': {
        status: 422,
        body: { errors: { id: ['ID inválido'], pin: ['PIN corto'] } },
      },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Software' }))

    expect(await screen.findByText('ID inválido')).toBeInTheDocument()
    expect(screen.getByText('ID inválido').tagName).toBe('LI')
    expect(screen.getByText('PIN corto')).toBeInTheDocument()
  })

  it('configures the support document with its own resolution and environment', async () => {
    const { location, onCompanyChanged } = renderWizard('support', {
      'POST /admin-api/companies/900123456/resolutions': { body: { message: 'ok' } },
      'PUT /admin-api/companies/900123456/environments/support': {
        body: { message: 'Ambiente listo' },
      },
    })

    await next()
    expect(await screen.findByLabelText(/Tipo de Documento/)).toHaveValue('11')
    expect(screen.queryByText(/Los campos vienen precargados/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Resolución creada exitosamente.')).toBeInTheDocument()
    await next()
    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '1')
    expect(await screen.findByText('Ambiente listo')).toBeInTheDocument()
    expect(onCompanyChanged).toHaveBeenCalled()
    installFakeServer({
      'PUT /admin-api/companies/900123456/environments/support': {
        status: 500,
        body: { message: 'Sin permiso' },
      },
    })
    await userEvent.selectOptions(screen.getByLabelText('Estado del Ambiente:'), '1')
    expect(await screen.findByText('Sin permiso')).toBeInTheDocument()
    await next()
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar' }))

    expect(currentPath(location)).toBe('/companies/900123456/production/tabs/support')
  })

  it('still offers the resolution form when the catalogue fails', async () => {
    renderWizard('support', { 'GET /admin-api/catalogs': { status: 500, body: {} } })

    await next()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Guardar' })).toBeInTheDocument())
  })
})
