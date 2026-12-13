import { screen } from '@testing-library/react'
import { DOCUMENT_PAYLOAD, PROFILE_PAYLOAD, TYPE_DOCUMENTS } from '../../testing/fixtures'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { CompanyDocumentsPage } from './CompanyDocumentsPage'
import { toWire } from '../../api-client'

describe('CompanyDocumentsPage', () => {
  it('lists every document of the company', async () => {
    installFakeServer({
      'GET /admin-api/companies/900123456': { body: PROFILE_PAYLOAD },
      'GET /admin-api/companies/900123456/documents': {
        body: toWire({ data: [DOCUMENT_PAYLOAD], currentPage: 1, lastPage: 1, total: 1 }),
      },
      'GET /admin-api/catalogs': { body: toWire({ typeDocuments: TYPE_DOCUMENTS }) },
      'GET /admin-api/companies/900123456/resolutions': {
        body: toWire({ data: [], currentPage: 1, lastPage: 1 }),
      },
    })

    renderRoute(<CompanyDocumentsPage />, '/company/900123456', '/company/:nit')

    expect(await screen.findByText('SETP990000204')).toBeInTheDocument()
  })

  it('reports unknown companies', async () => {
    installFakeServer({})

    renderRoute(<CompanyDocumentsPage />, '/company', '/company')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible cargar la información'
    )
  })
})
