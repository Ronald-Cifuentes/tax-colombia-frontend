import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer } from '../../testing/http'
import { currentPath, renderRoute } from '../../testing/routing'
import { SellerLoginPage } from './SellerLoginPage'
import { shortSecret } from '../../testing/secrets'

const SELLER_PASSWORD = shortSecret()

describe('SellerLoginPage', () => {
  it('signs the company in after checking its access', async () => {
    installFakeServer({
      'GET /admin-api/portals/sellers/900': { status: 204 },
      'POST /admin-api/portals/sellers/900/session': { status: 204 },
    })
    const { location } = renderRoute(<SellerLoginPage />, '/sellerlogin/900', '/sellerlogin/:nit')

    expect(
      await screen.findByRole('heading', { name: 'Ingreso para empresas' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Olvido su Password?' })).toHaveAttribute(
      'href',
      '/retrieve-password-seller/900'
    )
    await userEvent.type(screen.getByLabelText('Password'), SELLER_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    await waitFor(() => expect(currentPath(location)).toBe('/oksellerlogin/900'))
  })

  it('explains unknown companies', async () => {
    installFakeServer({})
    renderRoute(<SellerLoginPage />, '/sellerlogin', '/sellerlogin')

    expect(
      await screen.findByRole('heading', { name: 'Error en el ingreso para empresas' })
    ).toBeInTheDocument()
  })
})
