import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { CustomerPasswordPage } from './CustomerPasswordPage'
import { shortSecret } from '../../testing/secrets'

const NEW_PASSWORD = shortSecret()

describe('CustomerPasswordPage', () => {
  it('changes the acquirer password', async () => {
    installFakeServer({
      'PUT /admin-api/portals/customers/900/800/password': {
        body: { title: 'Actualizacion de password', message: 'Hecho' },
      },
    })
    renderRoute(
      <CustomerPasswordPage />,
      '/customer-password/900/800',
      '/customer-password/:nit/:customer'
    )

    await userEvent.type(screen.getByLabelText('Password'), NEW_PASSWORD)
    await userEvent.type(screen.getByLabelText('Confirm Password'), NEW_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByText('Hecho')).toBeInTheDocument()
  })

  it('tolerates missing parameters', () => {
    installFakeServer({})
    renderRoute(<CustomerPasswordPage />, '/customer-password', '/customer-password')

    expect(screen.getByRole('button', { name: 'Reset Password' })).toBeInTheDocument()
  })
})
