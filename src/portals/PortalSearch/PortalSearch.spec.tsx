import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { OWNER_SEARCH_FIELDS } from '../consts'
import { PortalSearch } from './PortalSearch'

describe('PortalSearch', () => {
  it('searches by the chosen field', async () => {
    const onSearch = jest.fn()
    render(<PortalSearch fields={OWNER_SEARCH_FIELDS} field='7' value='900' onSearch={onSearch} />)

    expect(screen.getByRole('combobox', { name: 'Campo para filtrar' })).toHaveValue('7')
    await userEvent.selectOptions(screen.getByRole('combobox'), '9')
    await userEvent.clear(screen.getByRole('textbox', { name: 'Valor a buscar' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Valor a buscar' }), 'SETP')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSearch).toHaveBeenCalledWith('9', 'SETP')
  })
})
