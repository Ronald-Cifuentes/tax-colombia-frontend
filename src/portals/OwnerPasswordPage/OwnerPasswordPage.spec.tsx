import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer } from '../../testing/http'
import { OwnerPasswordPage } from './OwnerPasswordPage'
import { shortSecret } from '../../testing/secrets'

const NEW_PASSWORD = shortSecret()

describe('OwnerPasswordPage', () => {
  it('changes the owner password', async () => {
    installFakeServer({
      'PUT /admin-api/portals/owner/password': {
        body: { title: 'Actualizacion de password', message: 'Hecho' },
      },
    })
    render(<OwnerPasswordPage />)

    await userEvent.type(screen.getByLabelText('Password'), NEW_PASSWORD)
    await userEvent.type(screen.getByLabelText('Confirm Password'), NEW_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    expect(await screen.findByText('Hecho')).toBeInTheDocument()
  })
})
