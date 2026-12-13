import { render, screen } from '@testing-library/react'
import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('announces the pending work', () => {
    render(<Spinner label='Cargando información...' size='lg' />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando información...')
    expect(screen.getByRole('status')).toHaveClass('spinner', 'lg')
  })

  it('is small by default', () => {
    render(<Spinner label='Procesando...' />)

    expect(screen.getByRole('status')).toHaveClass('sm')
  })
})
