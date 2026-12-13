import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pagination } from './Pagination'

function renderPagination(currentPage: number, lastPage: number, onSelect = jest.fn()): jest.Mock {
  render(
    <Pagination
      currentPage={currentPage}
      lastPage={lastPage}
      onSelect={onSelect}
      label='Paginación'
      previousLabel='Anterior'
      nextLabel='Siguiente'
    />
  )
  return onSelect
}

describe('Pagination', () => {
  it('renders nothing for a single page', () => {
    renderPagination(1, 1)

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('marks the current page and disables going back from the first page', () => {
    renderPagination(1, 3)

    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled()
  })

  it('disables going forward from the last page', () => {
    renderPagination(3, 3)

    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })

  it('selects neighbouring and explicit pages', async () => {
    const onSelect = renderPagination(2, 3)

    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await userEvent.click(screen.getByRole('button', { name: '3' }))

    expect(onSelect.mock.calls).toEqual([[1], [3], [3]])
  })

  it('collapses long page lists around gaps', () => {
    renderPagination(10, 30)

    expect(screen.getAllByText('...')).toHaveLength(2)
  })
})
