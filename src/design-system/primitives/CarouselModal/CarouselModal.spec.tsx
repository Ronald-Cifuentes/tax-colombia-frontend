import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CarouselModal } from './CarouselModal'

const SLIDES = [
  { src: '/a.png', caption: 'Paso 1' },
  { src: '/b.png', caption: 'Paso 2' },
  { src: '/c.png', caption: 'Paso 3' },
]

describe('CarouselModal', () => {
  it('cycles through the slides in both directions and jumps by indicator', async () => {
    const onClose = jest.fn()
    render(
      <CarouselModal
        title='Vista previa'
        slides={SLIDES}
        onClose={onClose}
        labels={{ close: 'Cerrar', previous: 'Anterior', next: 'Siguiente' }}
      />
    )

    expect(screen.getByRole('img', { name: 'Paso 1' })).toHaveAttribute('src', '/a.png')
    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(screen.getByRole('img', { name: 'Paso 3' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(screen.getByRole('img', { name: 'Paso 1' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Paso 2' }))
    expect(screen.getByRole('button', { name: 'Paso 2' })).toHaveAttribute('aria-current', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalled()
  })
})
