import { render, screen } from '@testing-library/react'
import { BatchResults } from './BatchResults'

const OUTCOMES = [
  { number: '1', accepted: true, message: 'Aceptada', details: [], payload: '{}' },
  { number: '2', accepted: false, message: '', details: ['Regla 90'], payload: '{"number":2}' },
]

describe('BatchResults', () => {
  it('shows the prepared summary before processing', () => {
    render(
      <BatchResults
        kind='sales'
        finished={false}
        prepared='Datos preparados.'
        outcomes={[]}
        failures={[]}
      />
    )

    expect(screen.getByText('Datos preparados.')).toBeInTheDocument()
  })

  it('reports each processed invoice and failure', () => {
    render(
      <BatchResults
        kind='health'
        finished
        prepared='x'
        outcomes={OUTCOMES}
        failures={['Error en Factura 3: offline']}
      />
    )

    expect(screen.getByText(/Se procesaron 3 facturas de salud\./)).toBeInTheDocument()
    expect(screen.getByText('Factura Salud 1')).toBeInTheDocument()
    expect(screen.getByText('Regla 90')).toBeInTheDocument()
    expect(screen.getByText('Error en Factura 3: offline')).toBeInTheDocument()
    expect(screen.queryByText('x')).not.toBeInTheDocument()
  })
})
