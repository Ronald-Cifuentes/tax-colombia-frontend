import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TYPE_DOCUMENTS } from '../../testing/fixtures'
import { installFakeServer, type FakeReply } from '../../testing/http'
import { ResolutionFormModal } from './ResolutionFormModal'

describe('ResolutionFormModal', () => {
  it('saves from the footer button showing progress', async () => {
    let finish: (reply: FakeReply) => void = () => undefined
    installFakeServer({
      'POST /admin-api/companies/900/resolutions': () =>
        new Promise<FakeReply>(resolve => (finish = resolve)),
    })
    const onSaved = jest.fn()
    render(
      <ResolutionFormModal
        isOpen
        title='Nueva Resolución'
        onClose={jest.fn()}
        nit='900'
        mode='create'
        typeDocuments={TYPE_DOCUMENTS}
        onSaved={onSaved}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(screen.getByRole('button', { name: /Guardando/ })).toBeDisabled()
    finish({ body: {} })

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
  })

  it('labels the edit action and closes on cancel', async () => {
    installFakeServer({})
    const onClose = jest.fn()
    render(
      <ResolutionFormModal
        isOpen
        title='Editar Resolución'
        onClose={onClose}
        nit='900'
        mode='edit'
        typeDocuments={TYPE_DOCUMENTS}
        onSaved={jest.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'Actualizar' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onClose).toHaveBeenCalled()
  })
})
