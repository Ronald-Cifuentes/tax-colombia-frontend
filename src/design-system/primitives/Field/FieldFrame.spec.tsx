import { render, screen } from '@testing-library/react'
import { FieldFrame } from './FieldFrame'

describe('FieldFrame', () => {
  it('surrounds a custom control with its label and messages', () => {
    render(
      <FieldFrame
        id='token'
        label='Token de la Empresa'
        help='Este token es usado para llamadas a la API.'
      >
        <input id='token' readOnly />
      </FieldFrame>
    )

    expect(screen.getByLabelText('Token de la Empresa')).toHaveAttribute('readonly')
    expect(screen.getByText('Este token es usado para llamadas a la API.')).toHaveAttribute(
      'id',
      'token-help'
    )
  })
})
