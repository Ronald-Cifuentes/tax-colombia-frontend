import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices, notify } from '../signals/notices'
import { NotificationStack } from './NotificationStack'

describe('NotificationStack', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    notices.value = []
  })

  afterEach(() => {
    act(() => jest.runOnlyPendingTimers())
    jest.useRealTimers()
  })

  it('announces successes politely and errors assertively', () => {
    render(<NotificationStack closeLabel='Cerrar' />)

    act(() => {
      notify('success', 'Empresa actualizada exitosamente.')
      notify('error', 'Error interno del servidor')
      notify('warning', 'Revise los datos')
      notify('info', 'Copiado')
    })

    expect(screen.getAllByRole('status').map(element => element.textContent)).toEqual([
      'Empresa actualizada exitosamente.',
      'Revise los datos',
      'Copiado',
    ])
    expect(screen.getByRole('alert')).toHaveTextContent('Error interno del servidor')
  })

  it('removes a notice after its display time', () => {
    render(<NotificationStack closeLabel='Cerrar' />)
    act(() => notify('success', 'Token copiado al portapapeles', 500))

    act(() => jest.advanceTimersByTime(500))

    expect(screen.queryByText('Token copiado al portapapeles')).not.toBeInTheDocument()
  })

  it('lets the user dismiss a notice', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    render(<NotificationStack closeLabel='Cerrar' />)
    act(() => notify('error', 'Error al actualizar el logo'))

    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByText('Error al actualizar el logo')).not.toBeInTheDocument()
  })
})
