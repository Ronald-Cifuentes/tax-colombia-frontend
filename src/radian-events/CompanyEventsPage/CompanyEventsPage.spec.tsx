import { screen } from '@testing-library/react'
import { PROFILE_PAYLOAD } from '../../testing/fixtures'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { CompanyEventsPage } from './CompanyEventsPage'
import { toWire } from '../../api-client'

describe('CompanyEventsPage', () => {
  it('opens the events of the company in the address', async () => {
    installFakeServer({
      'GET /admin-api/companies/900123456': { body: PROFILE_PAYLOAD },
      'GET /admin-api/companies/900123456/received-documents': {
        body: toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }),
      },
    })

    renderRoute(<CompanyEventsPage />, '/company/900123456/events', '/company/:nit/events')

    expect(
      await screen.findByRole('heading', { name: 'ORACLE TEST SAS - 900123456' })
    ).toBeInTheDocument()
  })

  it('reports unknown companies', async () => {
    installFakeServer({})

    renderRoute(<CompanyEventsPage />, '/events', '/events')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible cargar la información'
    )
  })
})
