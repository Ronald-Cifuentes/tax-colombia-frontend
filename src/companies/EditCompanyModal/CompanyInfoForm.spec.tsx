import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RemoteState } from '../../api-client'
import type { CatalogName, Catalogs } from '../../catalogs'
import { notices } from '../../notifications'
import { installFakeServer, lastRequestBody, type FakeRoute } from '../../testing/http'
import type { CompanySummary } from '../types'
import { CompanyInfoForm } from './CompanyInfoForm'
import { toWire } from '../../api-client'
import { testSignal } from '../../testing/signals/test-signal'

const busy = testSignal(false)

const COMPANY = {
  id: 1,
  identificationNumber: '900123456',
  dv: '8',
  typeDocumentIdentificationId: 6,
  typeRegimeId: 1,
  typeLiabilityId: 14,
  municipalityId: 820,
  merchantRegistration: '0000000-00',
  address: 'CALLE 1 # 2-3',
  phone: '3001234567',
} as CompanySummary

const READY = {
  status: 'ready',
  data: toWire({
    typeDocumentIdentifications: [
      { id: 6, name: 'NIT' },
      { id: 3, name: 'Cédula de ciudadanía' },
    ],
    typeRegimes: [{ id: 1, name: 'Responsable de IVA' }],
    typeLiabilities: [{ id: 14, name: 'No aplica - Otros' }],
    municipalities: [{ id: 820, name: 'Bogotá, D.C.' }],
  }),
} as unknown as RemoteState<Catalogs<CatalogName>>

function renderForm(
  route: FakeRoute,
  catalogs = READY
): { onSaved: jest.Mock; server: ReturnType<typeof installFakeServer> } {
  const server = installFakeServer({ 'PUT /admin-api/companies/1': route })
  const onSaved = jest.fn()
  render(
    <>
      <CompanyInfoForm
        company={COMPANY}
        catalogs={catalogs}
        formId='info'
        busy={busy}
        onSaved={onSaved}
      />
      <button type='submit' form='info'>
        enviar
      </button>
    </>
  )
  return { onSaved, server }
}

beforeEach(() => {
  busy.value = false
})

describe('CompanyInfoForm', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
    })
  })

  it('prefills the company data and its catalog choices', () => {
    renderForm({ body: {} })

    expect(screen.getByLabelText('Número de identificación')).toHaveValue('900123456')
    expect(screen.getByLabelText('Dígito de verificación')).toHaveValue('8')
    expect(screen.getByLabelText('Tipo de documento')).toHaveValue('6')
    expect(screen.getByLabelText('Municipio')).toHaveValue('820')
    expect(screen.getByLabelText('Dirección')).toHaveValue('CALLE 1 # 2-3')
  })

  it('offers no catalog choices until the catalogs arrive', () => {
    renderForm({ body: {} }, { status: 'loading' })

    expect(screen.getByLabelText('Tipo de régimen')).toBeEmptyDOMElement()
  })

  it('keeps only digits and recomputes the check digit', async () => {
    renderForm({ body: {} })
    const nit = screen.getByLabelText('Número de identificación')

    await userEvent.clear(nit)
    await userEvent.type(nit, '800.197-268')

    expect(nit).toHaveValue('800197268')
    expect(screen.getByLabelText('Dígito de verificación')).toHaveValue('4')
  })

  it('clears the check digit when the number is erased', async () => {
    renderForm({ body: {} })

    await userEvent.clear(screen.getByLabelText('Número de identificación'))

    expect(screen.getByLabelText('Dígito de verificación')).toHaveValue('')
  })

  it('sends every field and reports the server message', async () => {
    const { onSaved, server } = renderForm({
      body: { success: true, message: 'Empresa actualizada exitosamente.' },
    })

    await userEvent.click(screen.getByRole('button', { name: 'enviar' }))

    expect(lastRequestBody(server)).toEqual(
      toWire({
        identificationNumber: '900123456',
        dv: '8',
        typeDocumentIdentificationId: '6',
        typeRegimeId: '1',
        typeLiabilityId: '14',
        municipalityId: '820',
        merchantRegistration: '0000000-00',
        phone: '3001234567',
        address: 'CALLE 1 # 2-3',
      })
    )
    expect(notices.value.map(notice => notice.text)).toEqual(['Empresa actualizada exitosamente.'])
    expect(onSaved).toHaveBeenCalledTimes(1)
  })

  it('shows validation errors beside their fields', async () => {
    const { onSaved } = renderForm({
      status: 422,
      body: {
        success: false,
        message: 'Error de validación.',
        errors: toWire({
          identificationNumber: ['Ya existe una empresa con este número de identificación.'],
        }),
      },
    })

    await userEvent.click(screen.getByRole('button', { name: 'enviar' }))

    expect(screen.getByLabelText('Número de identificación')).toHaveAccessibleDescription(
      'Ya existe una empresa con este número de identificación. Solo números. El DV se calculará automáticamente.'
    )
    expect(notices.value.map(notice => notice.text)).toEqual([
      'Por favor corrige los errores en el formulario',
    ])
    expect(onSaved).not.toHaveBeenCalled()
  })

  it('reports other failures with the server message', async () => {
    renderForm({ status: 403, body: { message: 'No tienes permiso para editar esta empresa.' } })

    await userEvent.click(screen.getByRole('button', { name: 'enviar' }))

    expect(notices.value.map(notice => notice.text)).toEqual([
      'No tienes permiso para editar esta empresa.',
    ])
  })
})
