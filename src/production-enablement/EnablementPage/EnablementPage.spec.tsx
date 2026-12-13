import { screen } from '@testing-library/react'
import { PROFILE_PAYLOAD, TYPE_DOCUMENTS } from '../../testing/fixtures'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { EnablementPage } from './EnablementPage'
import { toWire } from '../../api-client'

describe('EnablementPage', () => {
  beforeEach(() => {
    installFakeServer({
      'GET /admin-api/companies/900123456': { body: PROFILE_PAYLOAD },
      'GET /admin-api/catalogs': { body: toWire({ typeDocuments: TYPE_DOCUMENTS }) },
      'GET /admin-api/companies/900123456/resolutions': {
        body: toWire({ data: [], currentPage: 1, lastPage: 1 }),
      },
    })
  })

  it('opens the invoice wizard of the company', async () => {
    renderRoute(
      <EnablementPage family='invoice' />,
      '/companies/900123456/production/invoice',
      '/companies/:nit/production/invoice'
    )

    expect(await screen.findByRole('button', { name: 'Actualizar Software' })).toBeInTheDocument()
  })

  it('opens the RADIAN environment switch', async () => {
    renderRoute(
      <EnablementPage family='event' />,
      '/companies/900123456/production/event',
      '/companies/:nit/production/event'
    )

    expect(await screen.findByLabelText('Estado del Ambiente:')).toBeInTheDocument()
  })

  it('reports unknown companies', async () => {
    renderRoute(<EnablementPage family='event' />, '/production', '/production')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible cargar la información'
    )
  })
})
