import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, toWire } from '../../api-client'
import { PasswordResetForm } from './PasswordResetForm'
import { shortSecret } from '../../testing/secrets'

const NEW_PASSWORD = shortSecret()

async function fill(): Promise<void> {
  await userEvent.type(screen.getByLabelText('Password'), NEW_PASSWORD)
  await userEvent.type(screen.getByLabelText('Confirm Password'), NEW_PASSWORD)
  await userEvent.click(screen.getByRole('button', { name: 'Reset Password' }))
}

describe('PasswordResetForm', () => {
  it('changes the password and shows the confirmation page', async () => {
    const onSubmit = jest
      .fn()
      .mockResolvedValue({ title: 'Actualizacion de password', message: 'Listo' })
    render(<PasswordResetForm onSubmit={onSubmit} />)

    await fill()

    expect(onSubmit).toHaveBeenCalledWith(
      toWire({ password: NEW_PASSWORD, passwordConfirmation: NEW_PASSWORD })
    )
    expect(
      await screen.findByRole('heading', { name: 'Actualizacion de password' })
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Listo')
  })

  it('shows validation errors next to the fields', async () => {
    render(
      <PasswordResetForm
        onSubmit={jest
          .fn()
          .mockRejectedValue(
            new ApiError(422, { errors: toWire({ passwordConfirmation: ['No coincide'] }) })
          )}
      />
    )

    await fill()

    expect(await screen.findByText('No coincide')).toBeInTheDocument()
  })

  it('reports unexpected failures on the password field', async () => {
    render(<PasswordResetForm onSubmit={jest.fn().mockRejectedValue(new Error('red'))} />)

    await fill()

    expect(await screen.findByText('Error interno del servidor')).toBeInTheDocument()
  })
})
