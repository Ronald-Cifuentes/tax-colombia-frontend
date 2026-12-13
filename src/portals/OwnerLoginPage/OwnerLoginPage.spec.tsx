import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer, lastRequestBody } from '../../testing/http'
import { currentPath, renderRoute } from '../../testing/routing'
import { OwnerLoginPage } from './OwnerLoginPage'
import { shortSecret } from '../../testing/secrets'

const OWNER_PASSWORD = shortSecret()

describe('OwnerLoginPage', () => {
  it('signs the API owner in and opens the documents', async () => {
    const server = installFakeServer({ 'POST /admin-api/portals/owner/session': { status: 204 } })
    const { location } = renderRoute(<OwnerLoginPage />, '/ownerapilogin', '/ownerapilogin')

    expect(
      screen.getByRole('heading', { name: 'Ingreso para propietario API' })
    ).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Password'), OWNER_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    await waitFor(() => expect(currentPath(location)).toBe('/okownerlogin'))
    expect(lastRequestBody(server)).toEqual({ password: OWNER_PASSWORD })
  })
})
