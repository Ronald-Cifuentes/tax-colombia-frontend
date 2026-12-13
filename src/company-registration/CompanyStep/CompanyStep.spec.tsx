import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import {
  installFakeServer,
  lastRequestBody,
  type FakeRoute,
  type FakeServer,
} from '../../testing/http'
import { CompanyStep } from './CompanyStep'
import { toWire } from '../../api-client'

const CATALOGS = toWire({
  typeDocumentIdentifications: [{ id: 6, name: 'NIT' }],
  typeOrganizations: [{ id: 1, name: 'Persona Jurídica' }],
  typeRegimes: [{ id: 2, name: 'No Responsable de IVA' }],
  typeLiabilities: [{ id: 14, name: 'No aplica - Otros' }],
  departments: [
    { id: 31, name: 'Valle' },
    { id: 5, name: 'Antioquia' },
  ],
  municipalities: [
    toWire({ id: 820, name: 'Cali', departmentId: 31 }),
    toWire({ id: 1, name: 'Medellín', departmentId: 5 }),
  ],
})

const RUT_FIELDS = toWire({
  nit: '900123456',
  dv: '8',
  businessName: 'ORACLE TEST SAS',
  merchantRegistration: '0000000-00',
  phone: '3001234567',
  email: 'oracle@example.com',
  address: 'CALLE 1',
  departmentId: 31,
  municipalityId: 820,
  typeDocumentIdentificationId: 6,
  typeLiabilityId: 14,
  typeOrganizationId: 1,
  typeRegimeId: null,
})

const texts = (): string[] => notices.value.map(notice => notice.text)

function renderStep(routes: Record<string, FakeRoute> = {}): {
  onCreated: jest.Mock
  server: FakeServer
} {
  const onCreated = jest.fn()
  const server = installFakeServer({ 'GET /admin-api/catalogs': { body: CATALOGS }, ...routes })
  render(<CompanyStep onCreated={onCreated} />)
  return { onCreated, server }
}

async function uploadRut(): Promise<void> {
  await userEvent.upload(
    screen.getByLabelText('Subir Ficha RUT (PDF)'),
    new File(['%PDF'], 'rut.pdf', { type: 'application/pdf' })
  )
}

describe('CompanyStep', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('demands every field before creating the company', async () => {
    const { onCreated } = renderStep()
    await screen.findByRole('option', { name: 'NIT' })

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getAllByText('Campo obligatorio.')).toHaveLength(13)
    expect(texts()).toEqual([
      'Por favor complete todos los campos obligatorios antes de continuar.',
    ])
    expect(onCreated).not.toHaveBeenCalled()
  })

  it('fills the form from the RUT and flags what was not detected', async () => {
    renderStep({ 'POST /admin-api/companies/rut': { body: { success: true, fields: RUT_FIELDS } } })
    await screen.findByRole('option', { name: 'NIT' })

    await uploadRut()

    expect(await screen.findByDisplayValue('ORACLE TEST SAS')).toBeInTheDocument()
    expect(screen.getByLabelText('Municipio')).toHaveValue('820')
    expect(screen.getByRole('option', { name: 'Cali' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Medellín' })).not.toBeInTheDocument()
    expect(screen.getByText('Campo obligatorio.')).toBeInTheDocument()
    expect(texts()).toEqual(['Datos del RUT cargados correctamente'])
    await userEvent.click(screen.getByRole('button', { name: 'Quitar archivo RUT' }))
    expect(screen.getByLabelText('Empresa')).toHaveValue('')
    expect(screen.queryByText('Campo obligatorio.')).not.toBeInTheDocument()
  })

  it('flags every field when the RUT yields no data', async () => {
    renderStep({ 'POST /admin-api/companies/rut': { body: { success: true } } })

    await uploadRut()

    expect(await screen.findAllByText('Campo no detectado.')).toHaveLength(9)
    expect(screen.getAllByText('Campo obligatorio.')).toHaveLength(3)
  })

  it('reports RUT extraction failures', async () => {
    renderStep({
      'POST /admin-api/companies/rut': { body: { success: false, message: 'PDF ilegible' } },
    })
    await uploadRut()
    await waitFor(() => expect(texts()).toEqual(['PDF ilegible']))

    installFakeServer({ 'POST /admin-api/companies/rut': { body: { success: false } } })
    await uploadRut()
    await waitFor(() => expect(texts()).toContain('Error procesando el RUT'))

    notices.value = []
    installFakeServer({ 'POST /admin-api/companies/rut': { status: 500, body: {} } })
    await uploadRut()
    await waitFor(() => expect(texts()).toEqual(['Error procesando el RUT']))
  })

  async function fillAll(): Promise<void> {
    await screen.findByRole('option', { name: 'NIT' })
    await userEvent.selectOptions(screen.getByLabelText('Tipo de Documento'), '6')
    fireEvent.change(screen.getByLabelText('Número de documento'), {
      target: { value: '900123456' },
    })
    fireEvent.change(screen.getByLabelText('DV'), { target: { value: '8' } })
    fireEvent.change(screen.getByLabelText('Empresa'), { target: { value: 'ORACLE' } })
    fireEvent.change(screen.getByLabelText('Registro Mercantil'), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '300' } })
    fireEvent.change(screen.getByLabelText('Correo Electrónico'), {
      target: { value: 'a@example.net' },
    })
    fireEvent.change(screen.getByLabelText('Dirección'), { target: { value: 'Calle 1' } })
    await userEvent.selectOptions(screen.getByLabelText('Departamento'), '31')
    await userEvent.selectOptions(screen.getByLabelText('Municipio'), '820')
    await userEvent.selectOptions(screen.getByLabelText('Tipo Responsabilidad'), '14')
    await userEvent.selectOptions(screen.getByLabelText('Organización'), '1')
    await userEvent.selectOptions(screen.getByLabelText('Régimen'), '2')
  }

  it('creates the company and hands over its token', async () => {
    const { onCreated, server } = renderStep({
      'POST /api/ubl2.1/config/900123456/8': {
        body: { success: true, message: 'Empresa creada', token: 'tok' },
      },
    })
    await fillAll()

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ token: 'tok', nit: '900123456' }))
    expect(lastRequestBody(server)).toMatchObject(
      toWire({ businessName: 'ORACLE', typeRegimeId: 2 })
    )
    expect(texts()).toEqual(['Empresa creada'])
  })

  it.each([
    [{ body: { success: false, error: 'Ya existe' } }, 'Ya existe'],
    [{ body: { success: false, message: 'Rechazada' } }, 'Rechazada'],
    [{ body: { success: false } }, 'Error al crear la empresa.'],
    [{ body: { success: true } }, ''],
    [{ status: 500, body: { message: 'Caída' } }, 'Caída'],
    [{ status: 500, body: {} }, 'Error inesperado al guardar la empresa.'],
  ])('reports the outcome %#', async (reply, message) => {
    renderStep({ 'POST /api/ubl2.1/config/900123456/8': reply })
    await fillAll()

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    await waitFor(() => expect(texts()).toEqual([message]))
  })

  it('shows the server validation errors under their fields', async () => {
    renderStep({
      'POST /api/ubl2.1/config/900123456/8': {
        status: 422,
        body: { errors: { nit: ['El NIT ya existe'] } },
      },
    })
    await fillAll()

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(await screen.findAllByText('El NIT ya existe')).toHaveLength(1)
  })

  it('keeps working while the catalogues are unavailable', async () => {
    installFakeServer({ 'GET /admin-api/catalogs': { status: 500, body: {} } })
    render(<CompanyStep onCreated={jest.fn()} />)

    expect(await screen.findByLabelText('Departamento')).toBeInTheDocument()
  })
})
