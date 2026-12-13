import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FileField } from './FileField'

function renderField(fileName: string | null, onSelect = jest.fn()): jest.Mock {
  render(
    <FileField
      id='logo-upload'
      label='Logo de la Empresa'
      placeholder='Seleccionar archivo...'
      buttonLabel='Buscar'
      fileName={fileName}
      accept='image/jpeg'
      help='Formato permitido: JPG únicamente.'
      onSelect={onSelect}
    />
  )
  return onSelect
}

describe('FileField', () => {
  it('shows the placeholder until a file is chosen', () => {
    renderField(null)

    expect(screen.getByText('Seleccionar archivo...')).toHaveAttribute('data-button', 'Buscar')
    expect(screen.getByLabelText('Logo de la Empresa')).toHaveAccessibleDescription(
      'Formato permitido: JPG únicamente.'
    )
  })

  it('shows the chosen file name', () => {
    renderField('logo.jpg')

    expect(screen.getByText('logo.jpg')).toBeInTheDocument()
  })

  it('reports the chosen file', async () => {
    const onSelect = renderField(null)
    const file = new File(['x'], 'logo.jpg', { type: 'image/jpeg' })

    await userEvent.upload(screen.getByLabelText('Logo de la Empresa'), file)

    expect(onSelect).toHaveBeenCalledWith(file, screen.getByLabelText('Logo de la Empresa'))
  })

  it('reports an empty choice', () => {
    const onSelect = renderField(null)

    fireEvent.change(screen.getByLabelText('Logo de la Empresa'), { target: { files: [] } })

    expect(onSelect).toHaveBeenCalledWith(null, expect.any(HTMLInputElement))
  })

  it('omits the help when none is given', () => {
    render(
      <FileField
        id='cert'
        label='Archivo'
        placeholder='Seleccionar archivo...'
        buttonLabel='Buscar'
        fileName={null}
        onSelect={jest.fn()}
      />
    )

    expect(screen.getByLabelText('Archivo')).not.toHaveAttribute('aria-describedby')
  })
})
