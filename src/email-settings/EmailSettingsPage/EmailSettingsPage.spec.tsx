import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer, type FakeReply, type FakeRoute } from '../../testing/http'
import { renderRoute, type RoutedRender } from '../../testing/routing'
import { EmailSettingsPage } from './EmailSettingsPage'
import { toWire } from '../../api-client'
import { shortSecret } from '../../testing/secrets'

const SMTP_PASSWORD = shortSecret()

const payload = (custom: boolean): FakeReply => ({
  body: {
    company: toWire({
      name: 'ORACLE TEST SAS',
      email: 'oracle@example.com',
      identificationNumber: '900123456',
      dv: '8',
    }),
    settings: toWire({
      mailHost: 'smtp.mailtrap.io',
      mailPort: 2525,
      mailUsername: 'user',
      mailEncryption: 'tls',
      mailFromAddress: null,
      mailFromName: null,
      hasCustomConfig: custom,
    }),
  },
})

function renderPage(
  routes: Record<string, FakeRoute>,
  path = '/companies/1/configuration/email',
  pattern = '/companies/:companyId/configuration/email'
): RoutedRender {
  installFakeServer(routes)
  return renderRoute(<EmailSettingsPage />, path, pattern)
}

describe('EmailSettingsPage', () => {
  it('shows the system configuration and saves custom settings', async () => {
    renderPage({
      'GET /admin-api/companies/1/mail-settings': payload(false),
      'PUT /admin-api/companies/1/mail-settings': { body: {} },
    })

    expect(screen.getByRole('heading', { name: 'Configuración de Correo' })).toBeInTheDocument()
    expect(await screen.findByText('Usando configuración general del sistema')).toBeInTheDocument()
    expect(
      screen.getByText('ORACLE TEST SAS - oracle@example.com - 900123456-8')
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña *')).toBeRequired()
    await userEvent.type(screen.getByLabelText('Contraseña *'), SMTP_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Guardar Configuración' }))

    expect(
      await screen.findByText('Configuracion de correo actualizada exitosamente.')
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(
      screen.queryByText('Configuracion de correo actualizada exitosamente.')
    ).not.toBeInTheDocument()
  })

  it('keeps the stored password of custom settings and reports errors', async () => {
    renderPage({
      'GET /admin-api/companies/1/mail-settings': payload(true),
      'PUT /admin-api/companies/1/mail-settings': {
        status: 422,
        body: { errors: toWire({ mailHost: ['Servidor inválido'] }) },
      },
    })

    expect(await screen.findByText('Configuración personalizada')).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña *')).not.toBeRequired()
    await userEvent.click(screen.getByRole('button', { name: 'Guardar Configuración' }))
    expect(await screen.findByText('Servidor inválido')).toBeInTheDocument()

    installFakeServer({ 'PUT /admin-api/companies/1/mail-settings': { status: 500, body: {} } })
    await userEvent.click(screen.getByRole('button', { name: 'Guardar Configuración' }))
    await waitFor(() =>
      expect(
        screen.getByText('Ocurrio un error al actualizar la configuracion de correo.')
      ).toBeInTheDocument()
    )
  })

  it('reports companies that cannot be loaded', async () => {
    renderPage({}, '/email', '/email')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible cargar la información'
    )
  })
})
