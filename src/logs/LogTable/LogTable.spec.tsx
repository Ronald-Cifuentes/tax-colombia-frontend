import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LogTable } from './LogTable'

const entries = Array.from({ length: 12 }, (_, index) => ({
  context: 'local',
  level: index === 0 ? 'error' : 'debug',
  levelClass: index === 0 ? 'danger' : 'info',
  date: `2026-12-11 10:${String(index).padStart(2, '0')}:00`,
  text: index === 0 ? 'Falla grave' : `Mensaje ${index}`,
  stack: index === 0 ? '#0 traza' : '',
}))

describe('LogTable', () => {
  beforeEach(() => localStorage.clear())

  it('shows the newest ten entries first with DataTables paging', async () => {
    render(<LogTable entries={entries} />)

    const rows = screen.getAllByRole('row').slice(1)
    expect(rows).toHaveLength(10)
    expect(rows[0]).toHaveTextContent('Mensaje 11')
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 to 10 of 12 entries')
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('status')).toHaveTextContent('Showing 11 to 12 of 12 entries')
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
    await userEvent.click(screen.getByRole('button', { name: '2' }))
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
  })

  it('collapses long page lists', () => {
    const many = Array.from({ length: 90 }, (_, index) => ({
      ...entries[1],
      date: String(index).padStart(3, '0'),
    }))

    render(<LogTable entries={many} />)

    expect(screen.getByText('…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '9' })).toBeInTheDocument()
  })

  it('sorts, searches, resizes pages and remembers the choice', async () => {
    const { unmount } = render(<LogTable entries={entries} />)

    await userEvent.click(screen.getByRole('button', { name: 'Level' }))
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('debug')
    expect(screen.getByRole('columnheader', { name: 'Level' })).toHaveAttribute(
      'aria-sort',
      'ascending'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Level' }))
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('error')
    await userEvent.selectOptions(screen.getByRole('combobox'), '25')
    expect(screen.getAllByRole('row')).toHaveLength(13)
    await userEvent.type(screen.getByRole('searchbox'), 'grave')
    expect(screen.getAllByRole('row')).toHaveLength(2)
    unmount()

    render(<LogTable entries={entries} />)
    expect(screen.getByRole('searchbox')).toHaveValue('grave')
    await userEvent.clear(screen.getByRole('searchbox'))
    await userEvent.type(screen.getByRole('searchbox'), 'nada')
    expect(screen.getByText('No matching records found')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Showing 0 to 0 of 0 entries')
  })

  it('expands the stack trace of an entry', async () => {
    render(<LogTable entries={entries.slice(0, 1)} />)
    const row = screen.getAllByRole('row')[1]

    expect(within(row).getByText(/error/)).toHaveClass('danger')
    await userEvent.click(within(row).getByRole('button', { name: 'Ver traza' }))
    expect(screen.getByText('#0 traza')).toBeInTheDocument()
    await userEvent.click(within(row).getByRole('button', { name: 'Ver traza' }))
    expect(screen.queryByText('#0 traza')).not.toBeInTheDocument()
  })
})
