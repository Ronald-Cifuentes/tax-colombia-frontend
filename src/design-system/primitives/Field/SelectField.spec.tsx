import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SelectField } from './SelectField'

const OPTIONS = [
  { value: 'tls', label: 'TLS' },
  { value: 'ssl', label: 'SSL' },
]

describe('SelectField', () => {
  it('offers its options', async () => {
    render(<SelectField id='encryption' label='Encriptación *' options={OPTIONS} />)

    await userEvent.selectOptions(screen.getByLabelText('Encriptación *'), 'ssl')

    expect(screen.getByLabelText('Encriptación *')).toHaveValue('ssl')
  })

  it('adds an empty placeholder option when requested', () => {
    render(
      <SelectField
        id='type'
        label='Tipo de Documento'
        options={OPTIONS}
        placeholder='Seleccionar tipo de documento'
        error='El tipo de documento es obligatorio.'
      />
    )

    expect(screen.getByRole('option', { name: 'Seleccionar tipo de documento' })).toHaveValue('')
    expect(screen.getByLabelText('Tipo de Documento')).toHaveAttribute('aria-invalid', 'true')
  })
})
