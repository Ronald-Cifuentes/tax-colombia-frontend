import { render, screen } from '@testing-library/react'
import { session } from '../authentication/signals/session'
import { installFakeServer } from '../testing/http'
import { App } from './App'

describe('App', () => {
  it('sends anonymous visitors to the login page', async () => {
    session.value = { status: 'unknown' }
    installFakeServer({
      'GET /admin-api/session': { status: 401, body: { message: 'Unauthenticated.' } },
    })

    render(<App />)

    expect(await screen.findByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })
})
