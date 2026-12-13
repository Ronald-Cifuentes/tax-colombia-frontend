import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, lastRequestBody, type FakeRoute } from '../../testing/http'
import type { CompanySummary } from '../types'
import { LogoForm } from './LogoForm'
import { testSignal } from '../../testing/signals/test-signal'

const API_TOKEN = crypto.randomUUID()

const busy = testSignal(false)

const COMPANY = { id: 1, apiToken: API_TOKEN } as CompanySummary

function renderForm(route: FakeRoute = { body: {} }): ReturnType<typeof installFakeServer> {
  const server = installFakeServer({ 'PUT /api/ubl2.1/config/logo': route })
  render(
    <>
      <LogoForm company={COMPANY} formId='logo' busy={busy} />
      <button type='submit' form='logo'>
        subir
      </button>
    </>
  )
  return server
}

function texts(): string[] {
  return notices.value.map(notice => notice.text)
}

const JPG = new File(['jpg'], 'logo.jpg', { type: 'image/jpeg' })

beforeEach(() => {
  busy.value = false
})

describe('LogoForm', () => {
  beforeEach(() => {
    act(() => {
      notices.value = []
    })
  })

  it('previews a valid JPG logo', async () => {
    renderForm()

    await userEvent.upload(screen.getByLabelText('Logo de la Empresa', { selector: 'input' }), JPG)

    expect(await screen.findByRole('img', { name: 'Vista previa del logo' })).toHaveAttribute(
      'src',
      'data:image/jpeg;base64,anBn'
    )
    expect(screen.getByText('logo.jpg')).toBeInTheDocument()
  })

  it('rejects files that are not JPG', async () => {
    renderForm()

    await userEvent.upload(
      screen.getByLabelText('Logo de la Empresa', { selector: 'input' }),
      new File(['png'], 'logo.png', { type: 'image/png' }),
      { applyAccept: false }
    )

    expect(texts()).toEqual(['Por favor selecciona un archivo JPG válido'])
    expect(screen.getByText('Seleccionar archivo...')).toBeInTheDocument()
  })

  it('rejects logos above two megabytes', async () => {
    renderForm()
    const large = new File(['x'], 'grande.jpg', { type: 'image/jpeg' })
    Object.defineProperty(large, 'size', { value: 2 * 1024 * 1024 + 1 })

    await userEvent.upload(
      screen.getByLabelText('Logo de la Empresa', { selector: 'input' }),
      large
    )

    expect(texts()).toEqual(['El archivo es demasiado grande. Tamaño máximo: 2MB'])
  })

  it('clears the preview when the selection is emptied', async () => {
    renderForm()
    await userEvent.upload(screen.getByLabelText('Logo de la Empresa', { selector: 'input' }), JPG)
    await screen.findByRole('img')

    await userEvent.upload(screen.getByLabelText('Logo de la Empresa', { selector: 'input' }), [])

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('asks for an image before uploading', async () => {
    renderForm()

    await userEvent.click(screen.getByRole('button', { name: 'subir' }))

    expect(texts()).toEqual(['Por favor selecciona una imagen'])
  })

  it('uploads the logo as base64 with the company token', async () => {
    const server = renderForm()
    await userEvent.upload(screen.getByLabelText('Logo de la Empresa', { selector: 'input' }), JPG)
    await screen.findByRole('img')

    await userEvent.click(screen.getByRole('button', { name: 'subir' }))

    expect(lastRequestBody(server)).toEqual({ logo: 'anBn' })
    expect(server.mock.calls[0][1]?.headers).toMatchObject({ Authorization: `Bearer ${API_TOKEN}` })
    expect(texts()).toEqual(['Logo actualizado exitosamente'])
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('reports upload failures', async () => {
    renderForm({ status: 500, body: {} })
    await userEvent.upload(screen.getByLabelText('Logo de la Empresa', { selector: 'input' }), JPG)
    await screen.findByRole('img')

    await userEvent.click(screen.getByRole('button', { name: 'subir' }))

    expect(texts()).toEqual(['Error al actualizar el logo'])
  })
})
