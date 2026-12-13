import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../../api-client'
import { PortalLoginForm } from './PortalLoginForm'
import { shortSecret } from '../../testing/secrets'

const PASSWORD = shortSecret()
const REJECTED_PASSWORD = shortSecret()

describe('PortalLoginForm', () => {
  it('submits the password and offers the recovery link', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined)
    render(<PortalLoginForm onSubmit={onSubmit} forgotHref='/retrieve-password/900765432' />)

    await userEvent.type(screen.getByLabelText('Password'), PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(onSubmit).toHaveBeenCalledWith(PASSWORD)
    expect(screen.getByRole('link', { name: 'Olvido su Password?' })).toHaveAttribute(
      'href',
      '/retrieve-password/900765432'
    )
  })

  it('shows the password validation message under the field', async () => {
    render(
      <PortalLoginForm
        onSubmit={jest
          .fn()
          .mockRejectedValue(new ApiError(422, { errors: { password: ['Password incorrecto'] } }))}
      />
    )

    await userEvent.type(screen.getByLabelText('Password'), REJECTED_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText('Password incorrecto')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('falls back to the server message', async () => {
    render(
      <PortalLoginForm
        onSubmit={jest.fn().mockRejectedValue(new ApiError(500, { message: 'Caído' }))}
      />
    )

    await userEvent.type(screen.getByLabelText('Password'), REJECTED_PASSWORD)
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText('Caído')).toBeInTheDocument()
  })
})
