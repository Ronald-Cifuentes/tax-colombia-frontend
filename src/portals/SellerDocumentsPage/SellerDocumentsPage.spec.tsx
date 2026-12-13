import { screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { SellerDocumentsPage } from './SellerDocumentsPage'

describe('SellerDocumentsPage', () => {
  it('lists the documents sent by the company', async () => {
    installFakeServer({
      'GET /admin-api/portals/sellers/900123456/documents': { body: { data: [] } },
    })

    renderRoute(<SellerDocumentsPage />, '/oksellerlogin/900123456', '/oksellerlogin/:nit')

    expect(
      screen.getByRole('heading', { name: 'Documentos enviados por la empresa - 900123456.' })
    ).toBeInTheDocument()
    expect(await screen.findByText('No hay documentos para mostrar.')).toBeInTheDocument()
  })

  it('tolerates a missing company parameter', async () => {
    installFakeServer({ 'GET /admin-api/portals/sellers//documents': { body: { data: [] } } })

    renderRoute(<SellerDocumentsPage />, '/oksellerlogin', '/oksellerlogin')

    expect(await screen.findByText('No hay documentos para mostrar.')).toBeInTheDocument()
  })
})
