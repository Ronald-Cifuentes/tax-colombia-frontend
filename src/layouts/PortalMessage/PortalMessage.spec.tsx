import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PortalMessage } from './PortalMessage'

describe('PortalMessage', () => {
  it('announces the outcome and returns to the previous page', async () => {
    const back = jest.spyOn(window.history, 'back').mockImplementation(() => undefined)
    render(
      <PortalMessage
        brand='APIDIAN'
        title='Actualizacion de password'
        message='Listo.'
        backLabel='Página anterior'
      />
    )

    expect(screen.getByRole('heading', { name: 'Actualizacion de password' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Listo.')
    await userEvent.click(screen.getByRole('button', { name: 'Página anterior' }))

    expect(back).toHaveBeenCalled()
    back.mockRestore()
  })
})
