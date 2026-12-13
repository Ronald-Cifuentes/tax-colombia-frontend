import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { session } from '../../authentication/signals/session'
import { notices } from '../../notifications'
import { installFakeServer, type FakeRoute } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import { RegistrationPage } from './RegistrationPage'
import { toWire } from '../../api-client'
import { shortSecret } from '../../testing/secrets'

const API_TOKEN = crypto.randomUUID()
const COMPANY_TOKEN = crypto.randomUUID()
const SOFTWARE_PIN = shortSecret()

const ADMIN = {
  id: 1,
  name: 'Admin',
  email: 'admin@example.com',
  apiToken: API_TOKEN,
  isPlatformAdmin: true,
}

const FIELDS = toWire({
  nit: '900123456',
  dv: '8',
  businessName: 'ORACLE TEST SAS',
  merchantRegistration: '1',
  phone: '300',
  email: 'oracle@example.com',
  address: 'CALLE 1',
  departmentId: 31,
  municipalityId: 820,
  typeDocumentIdentificationId: 6,
  typeLiabilityId: 14,
  typeOrganizationId: 1,
  typeRegimeId: 2,
})

const CATALOGS = toWire({
  typeDocumentIdentifications: [{ id: 6, name: 'NIT' }],
  typeOrganizations: [{ id: 1, name: 'Persona Jurídica' }],
  typeRegimes: [{ id: 2, name: 'No Responsable de IVA' }],
  typeLiabilities: [{ id: 14, name: 'No aplica - Otros' }],
  departments: [{ id: 31, name: 'Valle' }],
  municipalities: [toWire({ id: 820, name: 'Cali', departmentId: 31 })],
})

function renderWizard(routes: Record<string, FakeRoute> = {}): RoutedRender {
  installFakeServer({
    'GET /admin-api/catalogs': { body: CATALOGS },
    'POST /admin-api/companies/rut': { body: { success: true, fields: FIELDS } },
    'POST /api/ubl2.1/config/900123456/8': {
      body: { success: true, message: 'Empresa creada', token: COMPANY_TOKEN },
    },
    'PUT /api/ubl2.1/config/certificate': { body: { success: true, message: 'Certificado' } },
    'PUT /api/ubl2.1/config/software': { body: { success: true, message: 'Software' } },
    'GET /api/ubl2.1/table/resolutions/900123456/1': { body: { resolutions: [] } },
    'PUT /api/ubl2.1/config/resolution': { body: { success: true, message: 'Resolución' } },
    ...routes,
  })
  return renderRoute(<RegistrationPage />, '/configuration_admin', '/configuration_admin')
}

async function passCompanyCertificateAndSoftware(user = userEvent.setup()): Promise<void> {
  await screen.findByRole('option', { name: 'NIT' })
  await user.upload(
    screen.getByLabelText('Subir Ficha RUT (PDF)'),
    new File(['%PDF'], 'rut.pdf', { type: 'application/pdf' })
  )
  await screen.findByDisplayValue('ORACLE TEST SAS')
  await user.click(screen.getByRole('button', { name: 'Siguiente' }))
  await user.click(await screen.findByRole('button', { name: 'Siguiente' }))
  await screen.findByLabelText('Identificador del Software (ID)')
  await user.type(screen.getByLabelText('Identificador del Software (ID)'), 'sw')
  await user.type(screen.getByLabelText('PIN'), SOFTWARE_PIN)
  await user.click(screen.getByRole('button', { name: 'Siguiente' }))
}

describe('RegistrationPage', () => {
  beforeEach(() => {
    notices.value = []
    session.value = { status: 'authenticated', user: ADMIN }
  })

  it('forbids company creation to non platform administrators', () => {
    session.value = { status: 'authenticated', user: { ...ADMIN, isPlatformAdmin: false } }
    installFakeServer({})

    renderRoute(<RegistrationPage />, '/configuration_admin', '/configuration_admin')

    expect(screen.getByRole('alert')).toHaveTextContent('No tienes permiso para crear empresas.')
  })

  it('walks through every step and lands on the optional invoice', async () => {
    const { location } = renderWizard()
    expect(
      screen.getByRole('heading', { name: 'Configuracion de nueva empresa' })
    ).toBeInTheDocument()

    await passCompanyCertificateAndSoftware()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Siguiente (factura JSON opcional)' })
    )

    const editor = await screen.findByLabelText('JSON de la Factura')
    expect(JSON.parse((editor as HTMLTextAreaElement).value)).toMatchObject({
      prefix: 'SETP',
      number: 990000000,
    })
    await userEvent.type(editor, ' ')
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(currentPath(location)).toBe('/home')
  })

  it('lets an existing resolution be skipped', async () => {
    renderWizard({
      'GET /api/ubl2.1/table/resolutions/900123456/1': {
        body: { resolutions: [toWire({ typeDocumentId: 1, prefix: 'FE', resolution: '9' })] },
      },
    })

    await passCompanyCertificateAndSoftware()
    await userEvent.click(await screen.findByRole('button', { name: 'Omitir este paso →' }))

    expect(await screen.findByLabelText('JSON de la Factura')).toBeInTheDocument()
    expect(notices.value.map(notice => notice.text)).toContain(
      'Paso de resolución omitido: la empresa ya tiene resolución registrada.'
    )
  })

  it('returns home shortly after finishing', async () => {
    jest.useFakeTimers({ advanceTimers: true })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    const { location } = renderWizard({
      'GET /api/ubl2.1/table/resolutions/900123456/1': { status: 500, body: {} },
    })

    await passCompanyCertificateAndSoftware(user)
    await user.click(await screen.findByRole('button', { name: 'Terminar' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Terminar' })).not.toBeInTheDocument()
    )
    expect(currentPath(location)).toBe('/configuration_admin')
    act(() => {
      jest.advanceTimersByTime(800)
    })

    expect(currentPath(location)).toBe('/home')
    jest.useRealTimers()
  })
})
