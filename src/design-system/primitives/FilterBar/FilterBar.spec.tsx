import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FilterBar } from './FilterBar'
import type { FilterValue } from './types'

const FIELDS = [
  { key: 'number', label: 'Número', control: 'text' as const },
  { key: 'prefix', label: 'Prefijo', control: 'text' as const },
  { key: 'date', label: 'Fecha', control: 'date' as const },
  {
    key: 'state',
    label: 'Válido',
    control: 'select' as const,
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'no', label: 'No' },
    ],
  },
]

const LABELS = {
  field: 'Campo a filtrar',
  value: 'Valor a buscar',
  valuePlaceholder: 'Escriba el valor a buscar...',
  from: 'Desde',
  to: 'Hasta',
  search: 'Buscar',
  clear: 'Limpiar',
  clearTitle: 'Limpiar búsqueda',
  results: (total: number, label: string, display: string): string =>
    `${total} en ${label} para "${display}".`,
}

function renderBar(value: FilterValue, total = 3): { onSearch: jest.Mock; onClear: jest.Mock } {
  const onSearch = jest.fn()
  const onClear = jest.fn()
  render(
    <FilterBar
      fields={FIELDS}
      value={value}
      total={total}
      labels={LABELS}
      onSearch={onSearch}
      onClear={onClear}
    />
  )
  return { onSearch, onClear }
}

describe('FilterBar', () => {
  it('stays hidden when there is nothing to filter', () => {
    renderBar({ field: 'number', term: '', to: '' }, 0)

    expect(screen.queryByRole('search')).not.toBeInTheDocument()
  })

  it('searches by text', async () => {
    const { onSearch } = renderBar({ field: 'number', term: '', to: '' })

    await userEvent.type(screen.getByRole('textbox', { name: 'Valor a buscar' }), 'SETP1')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSearch).toHaveBeenCalledWith({ field: 'number', term: 'SETP1', to: '' })
    expect(screen.queryByRole('button', { name: 'Limpiar' })).not.toBeInTheDocument()
  })

  it('searches a date range', async () => {
    const { onSearch } = renderBar({ field: 'number', term: '', to: '' })

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Campo a filtrar' }), 'date')
    await userEvent.type(screen.getByLabelText('Desde'), '2026-12-01')
    await userEvent.type(screen.getByLabelText('Hasta'), '2026-12-11')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSearch).toHaveBeenCalledWith({ field: 'date', term: '2026-12-01', to: '2026-12-11' })
  })

  it('searches a choice', async () => {
    const { onSearch } = renderBar({ field: 'number', term: 'X', to: '' })

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Campo a filtrar' }),
      'state'
    )
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Válido' }), 'no')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSearch).toHaveBeenCalledWith({ field: 'state', term: 'no', to: '' })
  })

  it('summarises an active text search and clears it', async () => {
    const { onClear } = renderBar({ field: 'number', term: 'SETP', to: '' }, 2)

    expect(screen.getByText('2 en Número para "SETP".')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Valor a buscar' })).toHaveValue('SETP')
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar' }))

    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('summarises a date range, a single date and a choice', () => {
    const { unmount } = render(
      <FilterBar
        fields={FIELDS}
        value={{ field: 'date', term: '2026-12-01', to: '2026-12-11' }}
        total={0}
        labels={LABELS}
        onSearch={jest.fn()}
        onClear={jest.fn()}
      />
    )
    expect(screen.getByText('0 en Fecha para "2026-12-01 a 2026-12-11".')).toBeInTheDocument()
    expect(screen.getByLabelText('Hasta')).toHaveValue('2026-12-11')
    unmount()

    const second = render(
      <FilterBar
        fields={FIELDS}
        value={{ field: 'date', term: '', to: '2026-12-11' }}
        total={0}
        labels={LABELS}
        onSearch={jest.fn()}
        onClear={jest.fn()}
      />
    )
    expect(screen.getByText('0 en Fecha para "2026-12-11".')).toBeInTheDocument()
    second.unmount()

    render(
      <FilterBar
        fields={FIELDS}
        value={{ field: 'state', term: 'si', to: '' }}
        total={1}
        labels={LABELS}
        onSearch={jest.fn()}
        onClear={jest.fn()}
      />
    )
    expect(screen.getByText('1 en Válido para "Sí".')).toBeInTheDocument()
  })

  it('falls back to the first field and shows raw unknown choices', () => {
    render(
      <FilterBar
        fields={FIELDS}
        value={{ field: 'missing', term: 'zz', to: '' }}
        total={1}
        labels={LABELS}
        onSearch={jest.fn()}
        onClear={jest.fn()}
      />
    )

    expect(screen.getByText('1 en Número para "zz".')).toBeInTheDocument()
  })

  it('clears the inputs of a field that is not the searched one', async () => {
    renderBar({ field: 'number', term: 'SETP', to: '' })

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Campo a filtrar' }), 'date')
    expect(screen.getByLabelText('Desde')).toHaveValue('')

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Campo a filtrar' }),
      'state'
    )
    expect(screen.getByRole('combobox', { name: 'Válido' })).toHaveValue('si')
  })
  it('empties the text input when switching to another text field', async () => {
    renderBar({ field: 'number', term: 'SETP', to: '' })

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Campo a filtrar' }),
      'prefix'
    )

    expect(screen.getByRole('textbox')).toHaveValue('')
  })
})
