import { fireEvent, render, screen } from '@testing-library/react'
import { CREDIT_NOTE_RESOLUTION } from '../consts'
import { CreditNoteFields } from './CreditNoteFields'

describe('CreditNoteFields', () => {
  it('edits each credit note resolution value', () => {
    const onChange = jest.fn()
    render(<CreditNoteFields draft={CREDIT_NOTE_RESOLUTION} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Prefijo NC'), { target: { value: 'NCX' } })
    fireEvent.change(screen.getByLabelText('Vigencia hasta'), { target: { value: '2031-01-01' } })

    expect(onChange).toHaveBeenNthCalledWith(1, { ...CREDIT_NOTE_RESOLUTION, prefix: 'NCX' })
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ prefix: 'NC' }))
    expect(screen.getByRole('group', { name: 'Nota Crédito' })).toBeInTheDocument()
  })
})
