import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { installFakeServer, lastRequestBody } from '../../testing/http'
import { notices } from '../../notifications'
import { session } from '../signals/session'
import { LoginPage } from './LoginPage'
import { toWire } from '../../api-client'
import { shortSecret } from '../../testing/secrets'

const API_TOKEN = crypto.randomUUID()
const PASSWORD = shortSecret()

const USER = toWire({
  id: 1,
  name: 'Admin',
  email: 'admin@example.com',
  apiToken: API_TOKEN,
  isPlatformAdmin: true,
})

function renderLogin(): ReturnType<typeof memoryLocation> {
  const location = memoryLocation({ path: '/login', record: true })
  render(
    <Router hook={location.hook}>
      <LoginPage />
    </Router>
  )
  return location
}

async function submit(email: string, password: string, remember = false): Promise<void> {
  await userEvent.type(screen.getByLabelText('Dirección de Correo'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  if (remember) await userEvent.click(screen.getByLabelText('Recordarme'))
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    act(() => {
      session.value = { status: 'anonymous' }
      notices.value = []
    })
  })

  it('presents the administrator sign-in form with the email focused', () => {
    renderLogin()

    expect(screen.getByRole('heading', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(screen.getByText('Acceso solo para administradores de cuentas')).toBeInTheDocument()
    expect(screen.getByLabelText('Dirección de Correo')).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Facturalatam.com' })).toHaveAttribute(
      'href',
      'https://facturalatam.com'
    )
  })

  it('opens the session and goes to the companies list', async () => {
    const server = installFakeServer({ 'POST /admin-api/session': { body: { user: USER } } })
    const location = renderLogin()

    await submit('admin@example.com', PASSWORD, true)

    expect(lastRequestBody(server)).toEqual({
      email: 'admin@example.com',
      password: PASSWORD,
      remember: true,
    })
    expect(session.value).toEqual({
      status: 'authenticated',
      user: {
        id: 1,
        name: 'Admin',
        email: 'admin@example.com',
        apiToken: API_TOKEN,
        isPlatformAdmin: true,
      },
    })
    expect(location.history[location.history.length - 1]).toBe('/home')
  })

  it('shows the credential errors next to their fields', async () => {
    installFakeServer({
      'POST /admin-api/session': {
        status: 422,
        body: {
          message: 'Error',
          errors: {
            email: ['Estas credenciales no coinciden con nuestros registros.'],
            password: ['El campo contraseña es obligatorio.'],
          },
        },
      },
    })
    renderLogin()

    await submit('admin@example.com', 'malo')

    expect(screen.getByLabelText('Dirección de Correo')).toHaveAccessibleDescription(
      'Estas credenciales no coinciden con nuestros registros.'
    )
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      'El campo contraseña es obligatorio.'
    )
    expect(screen.getByRole('button', { name: 'Iniciar Sesión' })).toBeEnabled()
  })

  it('reports unexpected failures', async () => {
    installFakeServer({ 'POST /admin-api/session': { status: 500, body: { message: 'boom' } } })
    renderLogin()

    await submit('admin@example.com', PASSWORD)

    expect(notices.value.map(notice => notice.text)).toEqual(['Error interno del servidor'])
  })
})
