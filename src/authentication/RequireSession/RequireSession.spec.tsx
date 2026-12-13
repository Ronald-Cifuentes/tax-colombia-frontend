import { act, render, screen } from '@testing-library/react'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { installFakeServer } from '../../testing/http'
import { session } from '../signals/session'
import { RequireSession } from './RequireSession'
import { toWire } from '../../api-client'

const USER = toWire({
  id: 2,
  name: 'Ana Gómez',
  email: 'ana@example.org',
  apiToken: 't',
  isPlatformAdmin: false,
})

function renderGuarded(): ReturnType<typeof memoryLocation> {
  const location = memoryLocation({ path: '/home', record: true })
  render(
    <Router hook={location.hook}>
      <RequireSession>{user => <p>Hola {user.name}</p>}</RequireSession>
    </Router>
  )
  return location
}

describe('RequireSession', () => {
  beforeEach(() => {
    act(() => {
      session.value = { status: 'unknown' }
    })
  })

  it('renders the protected content for the signed-in administrator', async () => {
    installFakeServer({ 'GET /admin-api/session': { body: { user: USER } } })
    renderGuarded()

    expect(await screen.findByText('Hola Ana Gómez')).toBeInTheDocument()
  })

  it('sends anonymous visitors to the login page', async () => {
    installFakeServer({
      'GET /admin-api/session': { status: 401, body: { message: 'Unauthenticated.' } },
    })
    const location = renderGuarded()

    await act(async () => undefined)

    expect(location.history[location.history.length - 1]).toBe('/login')
  })

  it('treats an unreachable session service as signed out', async () => {
    installFakeServer({ 'GET /admin-api/session': { status: 500, body: {} } })
    const location = renderGuarded()

    await act(async () => undefined)

    expect(location.history[location.history.length - 1]).toBe('/login')
    expect(screen.queryByText(/Hola/)).not.toBeInTheDocument()
  })
})
