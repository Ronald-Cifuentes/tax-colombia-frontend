import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TextField } from './TextField'

describe('TextField', () => {
  it('labels its input', () => {
    render(<TextField id='phone' label='Teléfono' name='phone' />)

    expect(screen.getByLabelText('Teléfono')).toHaveAttribute('name', 'phone')
    expect(screen.getByLabelText('Teléfono')).not.toHaveAttribute('aria-describedby')
  })

  it('describes the input with its validation error and help', () => {
    render(
      <TextField
        id='dv'
        label='Dígito de verificación'
        error='El dígito de verificación es obligatorio.'
        help='Se calcula automáticamente'
        className='wide'
      />
    )

    const input = screen.getByLabelText('Dígito de verificación')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'dv-error dv-help')
    expect(input).toHaveClass('control', 'invalid')
    expect(input).toHaveAccessibleDescription(
      'El dígito de verificación es obligatorio. Se calcula automáticamente'
    )
    expect(input.parentElement).toHaveClass('field', 'wide')
  })

  it('describes the input with help alone', () => {
    render(<TextField id='nit' label='NIT' help='Solo números.' />)

    expect(screen.getByLabelText('NIT')).toHaveAttribute('aria-describedby', 'nit-help')
  })

  it('accepts typing', async () => {
    render(<TextField id='address' label='Dirección' />)

    await userEvent.type(screen.getByLabelText('Dirección'), 'CALLE 1')

    expect(screen.getByLabelText('Dirección')).toHaveValue('CALLE 1')
  })
})
