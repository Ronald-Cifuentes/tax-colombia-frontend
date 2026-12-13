import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { CufeModal } from './CufeModal'

describe('CufeModal', () => {
  it('copies the CUFE and confirms it', async () => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn().mockResolvedValue(undefined) } })
    render(<CufeModal cufe='abc123' onClose={jest.fn()} />)

    expect(screen.getByLabelText('Código Único de Factura Electrónica:')).toHaveValue('abc123')
    await userEvent.click(screen.getByRole('button', { name: 'Copiar' }))

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('abc123')
    expect(screen.getByText('✓ Copiado al portapapeles')).toBeInTheDocument()
  })

  it('reports when the browser refuses to copy the CUFE', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: jest.fn().mockRejectedValue(new DOMException('Denied')) },
    })
    render(<CufeModal cufe='abc123' onClose={jest.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Copiar' }))

    expect(screen.queryByText('✓ Copiado al portapapeles')).not.toBeInTheDocument()
    expect(notices.value.map(notice => notice.text)).toContain('No se pudo copiar al portapapeles')
  })
})
