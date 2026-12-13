import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer } from '../../testing/http'
import { currentPath, renderRoute } from '../../testing/routing'
import { CustomerLoginPage } from './CustomerLoginPage'
import { shortSecret } from '../../testing/secrets'

const CUSTOMER_PASSWORD = shortSecret()

describe('CustomerLoginPage', () => {
  it('signs the acquirer in after checking its access', async () => {
    installFakeServer({
      'GET /admin-api/portals/customers/900/800': { status: 204 },
      'POST /admin-api/portals/customers/900/800/session': { status: 204 },
    })
    const { location } = renderRoute(
      <CustomerLoginPage />,
      '/customerlogin/900/800',
      '/customerlogin/:nit/:customer'
    )

    expect(
      await screen.findByRole('heading', { name: 'Ingreso para adquirientes' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Olvido su Password?' })).toHaveAttribute(
      'href',
      '/retrieve-password/800'
    )
    await userEvent.type(screen.getByLabelText('Password'), CUSTOMER_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    await waitFor(() => expect(currentPath(location)).toBe('/okcustomerlogin/900/800'))
  })

  it('explains unknown acquirers', async () => {
    installFakeServer({ 'GET /admin-api/portals/customers//': { status: 404, body: {} } })
    renderRoute(<CustomerLoginPage />, '/customerlogin', '/customerlogin')

    expect(
      await screen.findByText('Los datos de emisor y/o adquiriente no se encuentran registrados.')
    ).toBeInTheDocument()
  })
})
