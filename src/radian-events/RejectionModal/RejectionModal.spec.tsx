import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReceivedDocument } from '../types'
import { RejectionModal } from './RejectionModal'

describe('RejectionModal', () => {
  it('sends the chosen rejection reason', async () => {
    const onSubmit = jest.fn()
    render(
      <RejectionModal
        document={{ number: 'FEPV1234' } as ReceivedDocument}
        onSubmit={onSubmit}
        onClose={jest.fn()}
      />
    )

    expect(
      screen.getByRole('dialog', { name: 'Motivo de Rechazo Factura FEPV1234' })
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Documento con inconsistencias.')).toBeChecked()
    await userEvent.click(screen.getByLabelText('Servicio no prestado.'))
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Rechazo' }))

    expect(onSubmit).toHaveBeenCalledWith('4')
  })

  it('closes without sending', async () => {
    const onClose = jest.fn()
    render(
      <RejectionModal
        document={{ number: 'X' } as ReceivedDocument}
        onSubmit={jest.fn()}
        onClose={onClose}
      />
    )

    await userEvent.click(screen.getAllByRole('button', { name: 'Cerrar' })[1])

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
