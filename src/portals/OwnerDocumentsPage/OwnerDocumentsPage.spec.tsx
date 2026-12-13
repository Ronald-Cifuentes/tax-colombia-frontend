import { screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { OwnerDocumentsPage } from './OwnerDocumentsPage'

describe('OwnerDocumentsPage', () => {
  it('lists the documents sent by every company', async () => {
    installFakeServer({ 'GET /admin-api/portals/owner/documents': { body: { data: [] } } })

    renderRoute(<OwnerDocumentsPage />, '/okownerlogin', '/okownerlogin')

    expect(
      screen.getByRole('heading', { name: 'Documentos enviados por todas las empresas.' })
    ).toBeInTheDocument()
    expect(await screen.findByText('No hay documentos para mostrar.')).toBeInTheDocument()
  })
})
