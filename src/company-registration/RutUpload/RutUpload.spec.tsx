import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RutUpload } from './RutUpload'

describe('RutUpload', () => {
  it('offers the PDF drop zone', async () => {
    const onSelect = jest.fn()
    render(<RutUpload fileName={null} progress={0} onSelect={onSelect} onReset={jest.fn()} />)
    const file = new File(['%PDF'], 'rut.pdf', { type: 'application/pdf' })

    await userEvent.upload(screen.getByLabelText('Subir Ficha RUT (PDF)'), file)

    expect(onSelect).toHaveBeenCalledWith(file)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('shows the chosen file with its progress and lets it be removed', async () => {
    const onReset = jest.fn()
    render(<RutUpload fileName='rut.pdf' progress={100} onSelect={jest.fn()} onReset={onReset} />)

    expect(screen.getByRole('progressbar', { name: 'rut.pdf' })).toHaveAttribute('value', '100')
    await userEvent.click(screen.getByRole('button', { name: 'Quitar archivo RUT' }))
    expect(onReset).toHaveBeenCalled()
  })
})
