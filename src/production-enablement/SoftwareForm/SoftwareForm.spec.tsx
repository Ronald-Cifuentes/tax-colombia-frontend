import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import {
  installFakeServer,
  lastRequestBody,
  type FakeReply,
  type FakeServer,
} from '../../testing/http'
import { SoftwareForm } from './SoftwareForm'
import { shortSecret } from '../../testing/secrets'

const SOFTWARE_PIN = shortSecret()

function renderForm(
  reply: FakeReply,
  scope: 'invoice' | 'support' = 'invoice'
): { server: FakeServer; onSaved: jest.Mock; onFailed: jest.Mock } {
  const handlers = { onSaved: jest.fn(), onFailed: jest.fn() }
  const server = installFakeServer({
    [`PUT /admin-api/companies/900123456/software/${scope}`]: reply,
  })
  render(<SoftwareForm company={COMPANY_PROFILE} scope={scope} {...handlers} />)
  return { ...handlers, server }
}

describe('SoftwareForm', () => {
  it('shows the configured software and updates it', async () => {
    const { onSaved, server } = renderForm({ body: { message: 'Software actualizado' } })

    expect(
      screen.getByText('Ya tienes un software configurado para esta empresa.')
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/ID Software/)).toHaveValue('sw-1')
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Software' }))

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('Software actualizado'))
    expect(lastRequestBody(server)).toEqual({
      id: 'sw-1',
      pin: COMPANY_PROFILE.environments.invoice.software?.pin,
    })
  })

  it('creates the support software and reports the default message', async () => {
    const { onSaved } = renderForm({ body: {} }, 'support')

    expect(
      screen.queryByText('Ya tienes un software configurado para esta empresa.')
    ).not.toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/ID Software/), 'sw-2')
    await userEvent.type(screen.getByLabelText(/PIN Software/), SOFTWARE_PIN)
    await userEvent.click(screen.getByRole('button', { name: 'Crear Software' }))

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('Software configurado correctamente.'))
  })

  it('reports validation and server failures', async () => {
    const { onFailed } = renderForm({
      status: 422,
      body: { errors: { id: ['ID inválido'], pin: ['PIN corto'] } },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Software' }))
    await waitFor(() => expect(onFailed).toHaveBeenCalledWith(['ID inválido', 'PIN corto']))

    installFakeServer({
      'PUT /admin-api/companies/900123456/software/invoice': { status: 500, body: {} },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar Software' }))
    await waitFor(() => expect(onFailed).toHaveBeenLastCalledWith(['Error interno del servidor']))
  })
})
