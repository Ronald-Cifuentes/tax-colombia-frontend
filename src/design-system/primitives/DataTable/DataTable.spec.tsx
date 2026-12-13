import { render, screen } from '@testing-library/react'
import { DataTable } from './DataTable'

describe('DataTable', () => {
  it('renders an accessible table inside a scrollable frame', () => {
    render(
      <DataTable label='Empresas' className='companies'>
        <tbody>
          <tr>
            <td>900123456</td>
          </tr>
        </tbody>
      </DataTable>
    )

    const table = screen.getByRole('table', { name: 'Empresas' })
    expect(table).toHaveClass('table', 'md')
    expect(table.parentElement).toHaveClass('frame', 'companies')
    expect(screen.getByRole('cell')).toHaveTextContent('900123456')
  })

  it('supports the compact size', () => {
    render(
      <DataTable size='sm'>
        <tbody />
      </DataTable>
    )

    expect(screen.getByRole('table')).toHaveClass('sm')
  })
})
