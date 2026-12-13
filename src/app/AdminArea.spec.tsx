import { screen } from '@testing-library/react'
import { session } from '../authentication/signals/session'
import { installFakeServer } from '../testing/http'
import { renderRoute } from '../testing/routing'
import { AdminArea } from './AdminArea'

const ADMIN = {
  id: 1,
  name: 'Admin',
  email: 'admin@example.com',
  apiToken: 't',
  isPlatformAdmin: true,
}

describe('AdminArea', () => {
  beforeEach(() => {
    installFakeServer({})
    session.value = { status: 'authenticated', user: ADMIN }
  })

  it('frames pages with the administration menu', () => {
    renderRoute(
      <AdminArea menu='default'>
        <p>contenido</p>
      </AdminArea>,
      '/home',
      '/home'
    )

    expect(screen.getByText('contenido')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Empresas/ })).toHaveAttribute('aria-current', 'page')
  })

  it('switches to the company menu inside a company', () => {
    renderRoute(
      <AdminArea menu='company'>
        <p>documentos</p>
      </AdminArea>,
      '/company/900123456',
      '/company/:nit'
    )

    expect(screen.getByRole('link', { name: /Listado de documentos/ })).toHaveAttribute(
      'href',
      '/company/900123456'
    )
  })
})
