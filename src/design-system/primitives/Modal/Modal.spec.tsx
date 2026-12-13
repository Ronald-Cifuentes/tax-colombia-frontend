import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

function renderModal(isOpen: boolean, onClose = jest.fn()): ReturnType<typeof render> {
  return render(
    <Modal
      isOpen={isOpen}
      title='Editar Empresa'
      onClose={onClose}
      closeLabel='Cerrar'
      size='lg'
      headerExtra={<a href='/plantilla.xlsx'>Descargar Plantilla</a>}
      footer={<button>Guardar</button>}
    >
      <p>contenido</p>
    </Modal>
  )
}

describe('Modal', () => {
  it('renders nothing while closed', () => {
    renderModal(false)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows a labelled modal dialog with its content and footer', () => {
    renderModal(true)

    const dialog = screen.getByRole('dialog', { name: 'Editar Empresa' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveClass('dialog', 'lg')
    expect(screen.getByText('contenido')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Descargar Plantilla' })).toBeInTheDocument()
  })

  it('locks the page scroll while open', () => {
    renderModal(true)

    expect(document.body.style.overflow).toBe('hidden')
  })

  it('closes from the close control', async () => {
    const onClose = jest.fn()
    renderModal(true, onClose)

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes with the escape key', async () => {
    const onClose = jest.fn()
    renderModal(true, onClose)

    await userEvent.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when the backdrop is clicked', async () => {
    const onClose = jest.fn()
    renderModal(true, onClose)

    await userEvent.click(document.querySelector('.backdrop') as HTMLElement)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('omits the footer and uses the medium size by default', () => {
    render(
      <Modal isOpen title='CUFE del documento' onClose={jest.fn()} closeLabel='Cerrar'>
        cufe
      </Modal>
    )

    expect(screen.getByRole('dialog')).toHaveClass('md')
    expect(document.querySelector('.footer')).not.toBeInTheDocument()
  })
})
