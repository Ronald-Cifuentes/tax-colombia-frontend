import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, lastRequestBody, type FakeRoute } from '../../testing/http'
import type { CompanySummary } from '../types'
import { CertificateForm } from './CertificateForm'
import { testSignal } from '../../testing/signals/test-signal'
import { politeRegion } from '../../testing/live-region'
import { shortSecret } from '../../testing/secrets'

const API_TOKEN = crypto.randomUUID()
const CERTIFICATE_PASSWORD = shortSecret()

const busy = testSignal(false)

const COMPANY = { id: 1, apiToken: API_TOKEN, certificate: null } as CompanySummary

function renderForm(
  company = COMPANY,
  route: FakeRoute = { body: {} }
): { onSaved: jest.Mock; server: ReturnType<typeof installFakeServer> } {
  const server = installFakeServer({ 'PUT /api/ubl2.1/config/certificate': route })
  const onSaved = jest.fn()
  render(
    <>
      <CertificateForm company={company} formId='cert' busy={busy} onSaved={onSaved} />
      <button type='submit' form='cert'>
        actualizar
      </button>
    </>
  )
  return { onSaved, server }
}

function texts(): string[] {
  return notices.value.map(notice => notice.text)
}

async function fill(password: string): Promise<void> {
  if (password) await userEvent.type(screen.getByLabelText('Contraseña del certificado'), password)
  await userEvent.upload(
    screen.getByLabelText('Archivo de certificado (.pfx / .p12)'),
    new File(['p12'], 'empresa.p12')
  )
}

beforeEach(() => {
  busy.value = false
})

describe('CertificateForm', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
    })
  })

  it('warns when the company has no certificate', () => {
    renderForm()

    expect(screen.getByText(politeRegion)).toHaveTextContent(
      'No hay certificado cargado para esta empresa.'
    )
  })

  it('describes the loaded certificate and its expiry', () => {
    renderForm({ ...COMPANY, certificate: { name: 'empresa.p12', expiresOn: '2027-03-09' } })

    expect(screen.getByText(politeRegion)).toHaveTextContent(
      'Certificado cargado: empresa.p12 — Vence: 09/03/2027'
    )
  })

  it('describes a loaded certificate without expiry', () => {
    renderForm({ ...COMPANY, certificate: { name: 'empresa.p12', expiresOn: null } })

    expect(screen.getByText(politeRegion)).toHaveTextContent('Certificado cargado: empresa.p12')
    expect(screen.getByText(politeRegion)).not.toHaveTextContent('Vence')
  })

  it('requires the certificate file', async () => {
    renderForm()

    await userEvent.click(screen.getByRole('button', { name: 'actualizar' }))

    expect(texts()).toEqual(['Por favor selecciona el archivo de certificado (.pfx o .p12)'])
  })

  it('requires the certificate password', async () => {
    renderForm()
    await fill('')

    await userEvent.click(screen.getByRole('button', { name: 'actualizar' }))

    expect(texts()).toEqual(['Por favor ingresa la contraseña del certificado'])
  })

  it('uploads the certificate and its password', async () => {
    const { onSaved, server } = renderForm(COMPANY, {
      body: { message: 'Certificado creado con éxito' },
    })
    await fill(CERTIFICATE_PASSWORD)

    await userEvent.click(screen.getByRole('button', { name: 'actualizar' }))

    expect(lastRequestBody(server)).toEqual({ certificate: 'cDEy', password: CERTIFICATE_PASSWORD })
    expect(texts()).toEqual(['Certificado creado con éxito'])
    expect(onSaved).toHaveBeenCalledTimes(1)
  })

  it('falls back to a generic success message', async () => {
    renderForm()
    await fill(CERTIFICATE_PASSWORD)

    await userEvent.click(screen.getByRole('button', { name: 'actualizar' }))

    expect(texts()).toEqual(['Certificado actualizado exitosamente'])
  })

  it('reports the server rejection', async () => {
    const { onSaved } = renderForm(COMPANY, {
      status: 422,
      body: { message: 'Contraseña incorrecta' },
    })
    await fill('mala')

    await userEvent.click(screen.getByRole('button', { name: 'actualizar' }))

    expect(texts()).toEqual(['Contraseña incorrecta'])
    expect(onSaved).not.toHaveBeenCalled()
  })
})
