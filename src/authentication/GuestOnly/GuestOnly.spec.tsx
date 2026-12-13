import { act, render, screen } from '@testing-library/react'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { installFakeServer, type FakeReply } from '../../testing/http'
import { session } from '../signals/session'
import { GuestOnly } from './GuestOnly'
import { toWire } from '../../api-client'

function renderGuest(): ReturnType<typeof memoryLocation> {
  const location = memoryLocation({ path: '/login', record: true })
  render(
    <Router hook={location.hook}>
      <GuestOnly>
        <p>formulario</p>
      </GuestOnly>
    </Router>
  )
  return location
}

describe('GuestOnly', () => {
  beforeEach(() => {
    act(() => {
      session.value = { status: 'unknown' }
    })
  })

  it('shows its content to visitors without a session', async () => {
    installFakeServer({ 'GET /admin-api/session': { status: 401, body: {} } })
    renderGuest()

    expect(await screen.findByText('formulario')).toBeInTheDocument()
  })

  it('sends signed-in administrators home', async () => {
    installFakeServer({
      'GET /admin-api/session': {
        body: {
          user: toWire({
            id: 1,
            name: 'Admin',
            email: 'a@example.net',
            apiToken: 't',
            isPlatformAdmin: true,
          }),
        },
      },
    })
    const location = renderGuest()

    await act(async () => undefined)

    expect(location.history[location.history.length - 1]).toBe('/home')
  })

  it('shows nothing while the session is being checked', () => {
    installFakeServer({ 'GET /admin-api/session': () => new Promise<FakeReply>(() => undefined) })
    renderGuest()

    expect(screen.queryByText('formulario')).not.toBeInTheDocument()
  })
})
