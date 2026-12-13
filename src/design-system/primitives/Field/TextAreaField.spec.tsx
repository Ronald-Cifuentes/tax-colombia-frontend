import { render, screen } from '@testing-library/react'
import { TextAreaField } from './TextAreaField'

describe('TextAreaField', () => {
  it('renders a multi-line control', () => {
    render(<TextAreaField id='json' label='JSON de la Factura' rows={10} />)

    const textarea = screen.getByLabelText('JSON de la Factura')
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveClass('control', 'multiline')
    expect(textarea).toHaveAttribute('aria-invalid', 'false')
  })
})
