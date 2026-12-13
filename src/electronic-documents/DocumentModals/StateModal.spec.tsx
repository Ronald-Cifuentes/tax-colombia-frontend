import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer } from '../../testing/http'
import { StateModal } from './StateModal'

describe('StateModal', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('confirms the state change and refreshes the list', async () => {
    installFakeServer({ 'POST /admin-api/documents/5/state': { body: { success: true } } })
    const handlers = { onClose: jest.fn(), onChanged: jest.fn() }
    render(<StateModal documentId={5} {...handlers} />)

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() => expect(handlers.onChanged).toHaveBeenCalled())
    expect(handlers.onClose).toHaveBeenCalled()
  })

  it('reports failures', async () => {
    installFakeServer({
      'POST /admin-api/documents/5/state': { status: 500, body: { message: 'Sin permiso' } },
    })
    render(<StateModal documentId={5} onClose={jest.fn()} onChanged={jest.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() => expect(notices.value.map(notice => notice.text)).toEqual(['Sin permiso']))
  })
})
