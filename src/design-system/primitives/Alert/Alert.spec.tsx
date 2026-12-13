import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Alert } from './Alert'

describe('Alert', () => {
  it('announces errors assertively', () => {
    render(<Alert tone='danger'>Error inesperado</Alert>)

    expect(screen.getByRole('alert')).toHaveClass('alert', 'danger')
  })

  it('announces other tones politely', () => {
    render(
      <Alert tone='info' className='hint'>
        Información
      </Alert>
    )

    const alert = screen.getByText('Información')

    expect(alert).toHaveAttribute('aria-live', 'polite')
    expect(alert).toHaveClass('info', 'hint')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers no dismiss control unless asked', () => {
    render(<Alert tone='success'>Guardado</Alert>)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('dismisses through its close control', async () => {
    const onDismiss = jest.fn()
    render(
      <Alert tone='warning' onDismiss={onDismiss} dismissLabel='Cerrar'>
        Aviso
      </Alert>
    )

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
