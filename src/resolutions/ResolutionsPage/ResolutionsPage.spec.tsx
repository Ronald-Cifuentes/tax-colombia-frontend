import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { PROFILE_PAYLOAD, RESOLUTION_PAYLOAD, TYPE_DOCUMENTS } from '../../testing/fixtures'
import { installFakeServer, type FakeRoute, type FakeServer } from '../../testing/http'
import { renderRoute, type RoutedRender } from '../../testing/routing'
import { ResolutionsPage } from './ResolutionsPage'
import { toWire } from '../../api-client'

const LIST = 'GET /admin-api/companies/900123456/resolutions'

function renderPage(
  routes: Record<string, FakeRoute> = {},
  prefilled = false,
  path = '/companies/900123456/configuration/resolutions'
): RoutedRender & { server: FakeServer } {
  const server = installFakeServer({
    'GET /admin-api/companies/900123456': { body: PROFILE_PAYLOAD },
    [LIST]: request => ({
      body: toWire({
        data: [
          RESOLUTION_PAYLOAD,
          toWire({
            ...RESOLUTION_PAYLOAD,
            id: 8,
            prefix: 'NC',
            typeEnvironmentId: null,
            from: null,
            to: null,
          }),
          toWire({ ...RESOLUTION_PAYLOAD, id: 9, prefix: 'PROD', typeEnvironmentId: 1 }),
        ],
        currentPage: Number(request.query.get('page') ?? 1),
        lastPage: 2,
      }),
    }),
    'GET /admin-api/catalogs': {
      body: toWire({ typeDocuments: [...TYPE_DOCUMENTS, { id: 99, name: 'Sin código' }] }),
    },
    ...routes,
  })
  const rendered = renderRoute(
    <ResolutionsPage prefilled={prefilled} />,
    path,
    '/companies/:nit/configuration/resolutions'
  )
  return { ...rendered, server }
}

describe('ResolutionsPage', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('lists the resolutions of the company with its identity', async () => {
    renderPage()

    expect(
      await screen.findByText('ORACLE TEST SAS - oracle@example.com - 900123456-8')
    ).toBeInTheDocument()
    expect(await screen.findByRole('cell', { name: 'Habilitación' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Producción' })).toBeInTheDocument()
    expect(screen.getAllByRole('cell', { name: '990000000 - 995000000' })).toHaveLength(2)
    expect(screen.getByRole('cell', { name: '-' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver' })).toHaveAttribute('href', '/home')
  })

  it('adopts the company environment for resolutions without one', async () => {
    renderPage({ 'PATCH /admin-api/companies/900123456/resolutions/8/environment': { body: {} } })

    await userEvent.click(await screen.findByRole('button', { name: 'Actualizar' }))

    await waitFor(() =>
      expect(notices.value.map(notice => notice.text)).toEqual([
        'Entorno de la resolución actualizado con éxito',
      ])
    )
  })

  it('reports failed environment adoption', async () => {
    renderPage({
      'PATCH /admin-api/companies/900123456/resolutions/8/environment': {
        status: 500,
        body: { message: 'Sin permiso' },
      },
    })

    await userEvent.click(await screen.findByRole('button', { name: 'Actualizar' }))

    await waitFor(() => expect(notices.value.map(notice => notice.text)).toEqual(['Sin permiso']))
  })

  it('creates and edits resolutions in a dialog and pages the list', async () => {
    const { server } = renderPage({
      'POST /admin-api/companies/900123456/resolutions': { body: { message: 'creada' } },
      'PUT /admin-api/companies/900123456/resolutions/7': { body: { message: 'editada' } },
    })
    await screen.findByRole('cell', { name: 'Habilitación' })

    await userEvent.click(screen.getByRole('button', { name: 'Nueva resolución' }))
    const dialog = screen.getByRole('dialog', { name: 'Nueva Resolución' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: 'Editar la resolución SETP' }))
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Editar Resolución' })).getByRole('button', {
        name: 'Cancelar',
      })
    )
    await userEvent.click(screen.getByRole('button', { name: 'Editar la resolución SETP' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Actualizar' })
    )
    await waitFor(() =>
      expect(notices.value.map(notice => notice.text)).toEqual(['creada', 'editada'])
    )

    await userEvent.click(screen.getByRole('button', { name: '2' }))
    await waitFor(() =>
      expect(server.mock.calls.some(([url]) => String(url).includes('page=2'))).toBe(true)
    )
  })

  it('opens the creation dialog prefilled from the DIAN ranges', async () => {
    renderPage({}, true, '/companies/900123456/configuration/resolutions?prefix=FE&resolution=187')

    const dialog = await screen.findByRole('dialog', { name: 'Nueva Resolución' })
    expect(within(dialog).getByDisplayValue('FE')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays usable when the profile and catalogues fail', async () => {
    installFakeServer({ [LIST]: { body: toWire({ data: [], currentPage: 1, lastPage: 1 }) } })
    renderRoute(<ResolutionsPage />, '/resolutions', '/resolutions')

    expect(
      await screen.findByRole('heading', { name: 'Listado de Resoluciones' })
    ).toBeInTheDocument()
  })
})
