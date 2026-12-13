import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, type FakeReply } from '../../testing/http'
import type { CompanySummary } from '../types'
import { EditCompanyModal } from './EditCompanyModal'
import { toWire } from '../../api-client'
import { shortSecret } from '../../testing/secrets'

const API_TOKEN = crypto.randomUUID()
const CERTIFICATE_PASSWORD = shortSecret()

const COMPANY: CompanySummary = {
  id: 1,
  identificationNumber: '900123456',
  dv: '8',
  totalDocuments: 1,
  userName: 'ORACLE TEST SAS',
  userEmail: 'oracle@example.com',
  apiToken: API_TOKEN,
  typeDocumentIdentificationId: 6,
  typeRegimeId: 1,
  typeLiabilityId: 14,
  municipalityId: 820,
  merchantRegistration: '0000000-00',
  address: 'CALLE 1 # 2-3',
  phone: '3001234567',
  certificate: null,
}

function renderModal(company: CompanySummary | null = COMPANY): {
  onClose: jest.Mock
  onUpdated: jest.Mock
} {
  const onClose = jest.fn()
  const onUpdated = jest.fn()
  render(
    <EditCompanyModal
      company={company}
      catalogs={{
        status: 'ready',
        data: toWire({
          typeDocumentIdentifications: [{ id: 6, name: 'NIT' }],
          typeRegimes: [{ id: 1, name: 'Responsable de IVA' }],
          typeLiabilities: [{ id: 14, name: 'No aplica - Otros' }],
          municipalities: [{ id: 820, name: 'Bogotá, D.C.' }],
          typeOrganizations: [],
          typeDocuments: [],
          departments: [],
        }),
      }}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  )
  return { onClose, onUpdated }
}

describe('EditCompanyModal', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
    })
  })

  it('stays closed without a company', () => {
    renderModal(null)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens on the company information with its save action', () => {
    renderModal()

    expect(screen.getByRole('dialog', { name: 'Editar Empresa' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Información de la Empresa' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByRole('button', { name: 'Guardar Información' })).toHaveAttribute(
      'form',
      'editCompanyForm'
    )
  })

  it('switches the footer action with the tab', async () => {
    renderModal()

    await userEvent.click(screen.getByRole('tab', { name: 'Logo de la Empresa' }))
    expect(screen.getByRole('button', { name: 'Actualizar Logo' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'API Token' }))
    expect(screen.queryByRole('button', { name: /Actualizar|Guardar/ })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Token de la Empresa')).toHaveValue(API_TOKEN)

    await userEvent.click(screen.getByRole('tab', { name: 'Certificado' }))
    expect(screen.getByRole('button', { name: 'Actualizar Certificado' })).toBeInTheDocument()
  })

  it('reopens on the information tab after closing', async () => {
    const { onClose } = renderModal()
    await userEvent.click(screen.getByRole('tab', { name: 'Certificado' }))

    await userEvent.click(
      within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Cerrar' })[0]
    )

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('tab', { name: 'Información de la Empresa' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  it('shows the busy state while saving and closes after a successful update', async () => {
    let release: (value: unknown) => void = () => undefined
    installFakeServer({
      'PUT /admin-api/companies/1': () =>
        new Promise<FakeReply>(resolve => {
          release = (): void => resolve({ body: { success: true } })
        }),
    })
    const { onClose, onUpdated } = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'Guardar Información' }))
    expect(screen.getByRole('button', { name: /Guardando.../ })).toBeDisabled()
    await act(async () => release(undefined))

    expect(notices.value.map(notice => notice.text)).toEqual(['Empresa actualizada exitosamente'])
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onUpdated).toHaveBeenCalledTimes(1)
  })

  it('shows the busy state of the logo upload', async () => {
    installFakeServer({
      'PUT /api/ubl2.1/config/logo': () => new Promise<FakeReply>(() => undefined),
    })
    renderModal()
    await userEvent.click(screen.getByRole('tab', { name: 'Logo de la Empresa' }))
    await userEvent.upload(
      screen.getByLabelText('Logo de la Empresa', { selector: 'input' }),
      new File(['jpg'], 'logo.jpg', { type: 'image/jpeg' })
    )

    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Logo' }))
    expect(await screen.findByRole('button', { name: /Subiendo logo.../ })).toBeDisabled()
  })

  it('shows the busy state of the certificate upload', async () => {
    installFakeServer({
      'PUT /api/ubl2.1/config/certificate': () => new Promise<FakeReply>(() => undefined),
    })
    renderModal()
    await userEvent.click(screen.getByRole('tab', { name: 'Certificado' }))
    await userEvent.type(screen.getByLabelText('Contraseña del certificado'), CERTIFICATE_PASSWORD)
    await userEvent.upload(
      screen.getByLabelText('Archivo de certificado (.pfx / .p12)'),
      new File(['p12'], 'cert.p12')
    )

    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Certificado' }))

    expect(await screen.findByRole('button', { name: /Actualizando.../ })).toBeDisabled()
  })
})
