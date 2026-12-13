import { render, screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { TaxesPage } from './TaxesPage'

describe('TaxesPage', () => {
  it('lists the DIAN taxes', async () => {
    installFakeServer({
      'GET /admin-api/taxes': {
        body: [{ id: 1, name: 'IVA', description: 'Impuesto sobre la Ventas', code: '01' }],
      },
    })
    render(<TaxesPage />)

    expect(
      await screen.findByRole('cell', { name: 'Impuesto sobre la Ventas' })
    ).toBeInTheDocument()
    expect(screen.getByText('Lista de Impuesto')).toBeInTheDocument()
  })

  it('shows an empty list when the taxes cannot be loaded', async () => {
    installFakeServer({ 'GET /admin-api/taxes': { status: 500, body: {} } })
    render(<TaxesPage />)

    expect(await screen.findByText('Sin Datos')).toBeInTheDocument()
  })
})
