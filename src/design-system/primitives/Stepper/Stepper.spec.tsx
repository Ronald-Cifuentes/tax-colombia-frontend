import { render, screen } from '@testing-library/react'
import { Stepper } from './Stepper'

describe('Stepper', () => {
  it('marks completed, current and pending steps', () => {
    render(<Stepper steps={['Software', 'Resolución', 'Producción']} current={1} label='Pasos' />)

    const items = screen.getAllByRole('listitem').filter(item => item.textContent)
    expect(items[0]).toHaveClass('completed')
    expect(items[1]).toHaveClass('active')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[2]).not.toHaveClass('active')
    expect(screen.getByRole('list', { name: 'Pasos' })).toBeInTheDocument()
  })
  it('draws the icon trail when icons are supplied', () => {
    render(
      <Stepper
        steps={['Empresa', 'Certificado']}
        current={1}
        label='Pasos'
        icons={[<i key='a'>A</i>, <i key='b'>B</i>]}
      />
    )

    const [first, second] = screen.getAllByRole('listitem')
    expect(first).toHaveClass('completed')
    expect(second).toHaveClass('active')
    expect(second).toHaveTextContent('BCertificado')
  })
})
