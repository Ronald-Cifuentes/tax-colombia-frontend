import { render, screen } from '@testing-library/react'
import { ConfigCard } from './ConfigCard'

describe('ConfigCard', () => {
  it('shows a titled header above its content', () => {
    render(
      <ConfigCard title='Configuración personalizada' className='mail'>
        <p>formulario</p>
      </ConfigCard>
    )

    expect(screen.getByRole('heading', { name: 'Configuración personalizada' })).toBeInTheDocument()
    expect(screen.getByText('formulario')).toBeInTheDocument()
    expect(screen.getByRole('heading').closest('section')).toHaveClass('card', 'mail')
  })
})
