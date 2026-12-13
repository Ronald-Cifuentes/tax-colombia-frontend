import { render, screen } from '@testing-library/react'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { session } from '../authentication/signals/session'
import { installFakeServer } from '../testing/http'
import { AppRoutes } from './AppRoutes'
import { toWire } from '../api-client'

const LAZY_ROUTE_MILLISECONDS = 3000

const ADMIN = {
  id: 1,
  name: 'Admin',
  email: 'admin@example.com',
  apiToken: 't',
  isPlatformAdmin: true,
}

function visit(path: string): void {
  render(
    <Router hook={memoryLocation({ path }).hook}>
      <AppRoutes />
    </Router>
  )
}

describe('AppRoutes', () => {
  beforeAll(async () => {
    await Promise.all([
      import('../api-documentation'),
      import('../companies'),
      import('../company-registration'),
      import('../electronic-documents'),
      import('../email-settings'),
      import('../logs'),
      import('../portals'),
      import('../production-enablement'),
      import('../radian-events'),
      import('../resolutions'),
      import('../taxes'),
    ])
  })

  beforeEach(() => {
    session.value = { status: 'authenticated', user: ADMIN }
    installFakeServer({
      'GET /admin-api/companies': { body: toWire({ canCreateCompanies: true, companies: [] }) },
      'GET /admin-api/taxes': { body: [] },
      'GET /admin-api/portals/owner/documents': { body: { data: [] } },
    })
  })

  it.each([
    ['/', 'Listado de Empresas'],
    ['/home', 'Listado de Empresas'],
    ['/tools', 'Documentación'],
    ['/configuration', 'Lista de Empresa'],
    ['/tax', 'Lista de Impuesto'],
    ['/documents', 'Lista de Documentos'],
    ['/companies/1/configuration/email', 'Configuración de Correo'],
    ['/companies/900/configuration/resolutions', 'Listado de Resoluciones'],
    ['/companies/900/configuration/resolutions/create', 'Nueva Resolución'],
    ['/configuration_admin', 'Configuracion de nueva empresa'],
    ['/logs', 'Laravel Log Viewer'],
    ['/ownerapilogin', 'Ingreso para propietario API'],
    ['/okownerlogin', 'Documentos enviados por todas las empresas.'],
    ['/okownersearch', 'Documentos enviados por todas las empresas.'],
    ['/owner-password', 'Reset Password'],
    ['/sellerlogin/900', 'Error en el ingreso para empresas'],
    ['/oksellerlogin/900', 'Documentos enviados por la empresa - 900.'],
    ['/oksellerssearch/900', 'Documentos enviados por la empresa - 900.'],
    [
      '/oksellersdocumentsreception/900',
      'Recibir documento, Seleccione el archivo Attached Document XML',
    ],
    ['/oksellersradianevents/900', 'Eventos RADIAN - Documentos recibidos empresa - 900.'],
    ['/oksellersradiansearch/900', 'Eventos RADIAN - Documentos recibidos empresa - 900.'],
    ['/seller-password/900', 'Reset Password'],
    ['/retrieve-password-seller/900', 'Solicitud de nuevo password'],
    ['/accept-retrieve-password-seller/900/abc', 'Confirmacion de nuevo password'],
    ['/customerlogin/900/800', 'Error en el ingreso para adquirientes'],
    ['/okcustomerlogin/900/800', 'Documentos del adquiriente'],
    ['/customer-password/900/800', 'Reset Password'],
    ['/retrieve-password/800', 'Solicitud de nuevo password'],
    ['/accept-retrieve-password/800/abc', 'Confirmacion de nuevo password'],
    [
      '/accept-reject-document/900/800/SETP/1/2026-12-11',
      'Aceptar ó Rechazar Documento Electronico',
    ],
    ['/no-existe', 'Not Found'],
  ])('renders %s', async (path, text) => {
    visit(path)

    expect(
      (await screen.findAllByText(text, {}, { timeout: LAZY_ROUTE_MILLISECONDS }))[0]
    ).toBeInTheDocument()
  })

  it.each([
    '/company/900',
    '/company/900/events',
    '/companies/900/production',
    '/companies/900/production/tabs',
    '/companies/900/production/tabs/support',
    '/companies/900/production/invoice',
  ])('reports the missing company on %s', async path => {
    visit(path)

    expect(
      await screen.findByText(
        /No fue posible cargar la información/,
        {},
        { timeout: LAZY_ROUTE_MILLISECONDS }
      )
    ).toBeInTheDocument()
  })

  it('serves the Swagger UI to signed in users', async () => {
    visit('/documentation')

    expect(await screen.findByTitle('Documentación del API')).toBeInTheDocument()
  })

  it('shows the login page to anonymous visitors', async () => {
    session.value = { status: 'anonymous' }

    visit('/login')

    expect(await screen.findByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
  })
})
