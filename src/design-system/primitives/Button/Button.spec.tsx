import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('renders a button that does not submit forms by default', () => {
    render(<Button>Guardar</Button>)

    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute('type', 'button')
  })

  it('applies the variant, the size and the caller class', () => {
    render(
      <Button variant='success' size='sm' className='extra'>
        Confirmar
      </Button>
    )

    expect(screen.getByRole('button')).toHaveClass('button', 'success', 'sm', 'extra')
  })

  it('uses the primary medium appearance when none is given', () => {
    render(<Button>Siguiente</Button>)

    expect(screen.getByRole('button')).toHaveClass('primary', 'md')
  })

  it('invokes the click handler', async () => {
    const onClick = jest.fn()
    render(<Button onClick={onClick}>Buscar</Button>)

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('can submit a form', () => {
    render(<Button type='submit'>Ingresar</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })
})
