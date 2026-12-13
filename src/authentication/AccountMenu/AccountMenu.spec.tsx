import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { installFakeServer } from '../../testing/http'
import { notices } from '../../notifications'
import { session } from '../signals/session'
import type { AdminUser } from '../types'
import { AccountMenu } from './AccountMenu'

const OWNER_TOKEN = crypto.randomUUID()
const MEMBER_TOKEN = crypto.randomUUID()

const OWNER: AdminUser = {
  id: 1,
  name: 'Admin',
  email: 'admin@example.com',
  apiToken: OWNER_TOKEN,
  isPlatformAdmin: true,
}
const MEMBER: AdminUser = {
  id: 7,
  name: 'Ana Gómez',
  email: 'ana@example.org',
  apiToken: MEMBER_TOKEN,
  isPlatformAdmin: false,
}

function renderMenu(user: AdminUser): ReturnType<typeof memoryLocation> {
  const location = memoryLocation({ path: '/home', record: true })
  render(
    <Router hook={location.hook}>
      <AccountMenu user={user} />
    </Router>
  )
  return location
}

describe('AccountMenu', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
      session.value = { status: 'authenticated', user: MEMBER }
    })
  })

  it('shows the initials of the administrator', () => {
    renderMenu(MEMBER)

    expect(screen.getByRole('button', { name: 'Cuenta de Ana Gómez' })).toHaveTextContent('AG')
  })

  it('shows the name and email above the actions', async () => {
    renderMenu(MEMBER)

    await userEvent.click(screen.getByRole('button', { name: 'Cuenta de Ana Gómez' }))

    expect(screen.getByText('Ana Gómez')).toBeInTheDocument()
    expect(screen.getByText('ana@example.org')).toBeInTheDocument()
  })

  it('copies the API token of non-owner administrators', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    renderMenu(MEMBER)

    await userEvent.click(screen.getByRole('button', { name: 'Cuenta de Ana Gómez' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Copiar Token' }))

    expect(writeText).toHaveBeenCalledWith(MEMBER_TOKEN)
    expect(notices.value.map(notice => notice.text)).toEqual(['Token copiado al portapapeles'])
  })

  it('reports when the browser refuses to copy the token', async () => {
    const writeText = jest.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
    Object.assign(navigator, { clipboard: { writeText } })
    renderMenu(MEMBER)

    await userEvent.click(screen.getByRole('button', { name: 'Cuenta de Ana Gómez' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Copiar Token' }))

    expect(notices.value.map(notice => notice.text)).toEqual(['No se pudo copiar al portapapeles'])
  })

  it('does not offer the token copy to the platform owner', async () => {
    renderMenu(OWNER)

    await userEvent.click(screen.getByRole('button', { name: 'Cuenta de Admin' }))

    expect(screen.queryByRole('menuitem', { name: 'Copiar Token' })).not.toBeInTheDocument()
  })

  it('signs out and returns to the login page', async () => {
    installFakeServer({ 'DELETE /admin-api/session': { status: 204 } })
    const location = renderMenu(MEMBER)

    await userEvent.click(screen.getByRole('button', { name: 'Cuenta de Ana Gómez' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Cerrar Sesión' }))

    expect(session.value).toEqual({ status: 'anonymous' })
    expect(location.history[location.history.length - 1]).toBe('/login')
  })
})
