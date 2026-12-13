import { render, screen, within } from '@testing-library/react'
import { ListTable } from './ListTable'

interface Tax {
  id: number
  name: string
}

const COLUMNS = [
  { key: 'id', label: '#', width: 180, render: (tax: Tax): string | number => tax.id },
  { key: 'name', label: 'Nombre', width: 220, render: (tax: Tax): string => tax.name },
]

describe('ListTable', () => {
  it('lays out fixed-width columns and stripes alternate rows', () => {
    render(
      <ListTable
        label='Impuestos'
        columns={COLUMNS}
        rows={[
          { id: 1, name: 'IVA' },
          { id: 2, name: 'IC' },
        ]}
        rowKey={tax => tax.id}
        emptyText='Sin Datos'
        striped
      />
    )

    const table = screen.getByRole('table', { name: 'Impuestos' })
    expect(table).toHaveStyle({ width: '400px' })
    const rows = within(table).getAllByRole('row')
    expect(rows[1]).not.toHaveClass('striped')
    expect(rows[2]).toHaveClass('striped')
    expect(within(rows[2]).getByRole('cell', { name: 'IC' })).toBeInTheDocument()
    expect(screen.queryByText('Sin Datos')).not.toBeInTheDocument()
  })

  it('pins columns to the right edge', () => {
    render(
      <ListTable
        columns={[
          ...COLUMNS,
          { key: 'xml', label: 'XML', width: 120, render: (): string => 'x', pinned: true },
          { key: 'pdf', label: 'PDF', width: 120, render: (): string => 'p', pinned: true },
        ]}
        rows={[{ id: 1, name: 'IVA' }]}
        rowKey={tax => tax.id}
        emptyText='Sin Datos'
      />
    )

    expect(screen.getByRole('columnheader', { name: 'XML' })).toHaveStyle({ right: '120px' })
    expect(screen.getByRole('cell', { name: 'p' })).toHaveStyle({ right: '0px' })
    expect(screen.getByRole('cell', { name: 'IVA' })).not.toHaveClass('pinned')
  })

  it('explains an empty list', () => {
    render(<ListTable columns={COLUMNS} rows={[]} rowKey={tax => tax.id} emptyText='Sin Datos' />)

    expect(screen.getByText('Sin Datos')).toBeInTheDocument()
  })
})
