import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import { CertificateStep } from './CertificateStep'
import { shortSecret } from '../../testing/secrets'

const API_TOKEN = crypto.randomUUID()
const CERTIFICATE_PASSWORD = shortSecret()

const texts = (): string[] => notices.value.map(notice => notice.text)

function renderStep(reply: FakeReply): { onSaved: jest.Mock; server: FakeServer } {
  const onSaved = jest.fn()
  const server = installFakeServer({ 'PUT /api/ubl2.1/config/certificate': reply })
  render(<CertificateStep token={API_TOKEN} onSaved={onSaved} />)
  return { onSaved, server }
}

describe('CertificateStep', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('uploads the certificate in base64 with its password', async () => {
    const { onSaved, server } = renderStep({
      body: { success: true, message: 'Certificado guardado' },
    })

    await userEvent.upload(
      screen.getByLabelText('File', { selector: 'input' }),
      new File(['abc'], 'firma.pfx')
    )
    expect(await screen.findByText('firma.pfx')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Password'), CERTIFICATE_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(lastRequestBody(server)).toEqual({ certificate: 'YWJj', password: CERTIFICATE_PASSWORD })
    expect(texts()).toEqual(['Certificado guardado'])
    expect(screen.getByRole('link', { name: /Adquirir certificado/ })).toHaveAttribute(
      'target',
      '_blank'
    )
  })

  it('sends an empty certificate when none was chosen and shows field errors', async () => {
    const { onSaved, server } = renderStep({
      status: 422,
      body: {
        errors: { certificate: ['El certificado es obligatorio'], password: ['Clave requerida'] },
      },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(await screen.findByText('El certificado es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('Clave requerida')).toBeInTheDocument()
    expect(lastRequestBody(server)).toEqual({ certificate: '', password: '' })
    expect(onSaved).not.toHaveBeenCalled()
  })

  it.each([
    [{ body: { success: false, message: 'Clave incorrecta' } }, 'Clave incorrecta'],
    [{ body: { success: false } }, ''],
    [{ body: { success: true } }, ''],
    [{ status: 500, body: { message: 'Caída' } }, 'Caída'],
  ])('reports the outcome %#', async (reply, message) => {
    renderStep(reply)

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    await waitFor(() => expect(texts()).toEqual([message]))
  })
})
