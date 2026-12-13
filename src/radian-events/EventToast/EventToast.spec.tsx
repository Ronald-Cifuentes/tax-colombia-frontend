import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EventToast } from './EventToast'
import { politeRegion } from '../../testing/live-region'

describe('EventToast', () => {
  it('renders nothing without an outcome', () => {
    const { container } = render(<EventToast outcome={null} onDismiss={jest.fn()} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('confirms a successful event', () => {
    render(
      <EventToast outcome={{ success: true, message: 'Evento registrado' }} onDismiss={jest.fn()} />
    )

    expect(screen.getByText(politeRegion)).toHaveTextContent(/Éxito:\s*Evento registrado/)
  })

  it('warns about a failed event and can be dismissed', async () => {
    const onDismiss = jest.fn()
    render(<EventToast outcome={{ success: false, message: 'Rechazado' }} onDismiss={onDismiss} />)

    expect(screen.getByRole('alert')).toHaveTextContent(/Aviso:\s*Rechazado/)
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
