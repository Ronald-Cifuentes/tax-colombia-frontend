import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { JsonModal } from './JsonModal'

describe('JsonModal', () => {
  it('shows the JSON content and closes', async () => {
    const onClose = jest.fn()
    render(<JsonModal title='Respuesta dada por el API' content='{"a": 1}' onClose={onClose} />)

    expect(screen.getByRole('dialog', { name: 'Respuesta dada por el API' })).toHaveTextContent(
      '{"a": 1}'
    )
    await userEvent.click(screen.getAllByRole('button', { name: 'Cerrar' })[1])
    expect(onClose).toHaveBeenCalled()
  })
})
