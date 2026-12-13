import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { SellerPasswordPage } from './SellerPasswordPage'
import { shortSecret } from '../../testing/secrets'

const NEW_PASSWORD = shortSecret()

describe('SellerPasswordPage', () => {
  it('changes the company portal password', async () => {
    installFakeServer({
      'PUT /admin-api/portals/sellers/900/password': {
        body: { title: 'Actualizacion de password', message: 'Hecho' },
      },
    })
    renderRoute(<SellerPasswordPage />, '/seller-password/900', '/seller-password/:nit')

    await userEvent.type(screen.getByLabelText('Password'), NEW_PASSWORD)
    await userEvent.type(screen.getByLabelText('Confirm Password'), NEW_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByText('Hecho')).toBeInTheDocument()
  })

  it('tolerates a missing company parameter', () => {
    installFakeServer({})
    renderRoute(<SellerPasswordPage />, '/seller-password', '/seller-password')

    expect(screen.getByRole('button', { name: 'Reset Password' })).toBeInTheDocument()
  })
})
