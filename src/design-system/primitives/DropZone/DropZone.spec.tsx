import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DropZone } from './DropZone'

const renderZone = (onFile = jest.fn()): jest.Mock => {
  render(
    <DropZone
      id='rut'
      accept='application/pdf'
      label='Ficha RUT'
      tip='Solo archivos PDF'
      onFile={onFile}
    >
      Arrastra tu archivo aquí
    </DropZone>
  )
  return onFile
}

describe('DropZone', () => {
  it('hands over a file picked from the dialog', async () => {
    const onFile = renderZone()
    const file = new File(['%PDF'], 'rut.pdf', { type: 'application/pdf' })

    await userEvent.upload(screen.getByLabelText('Ficha RUT'), file)

    expect(onFile).toHaveBeenCalledWith(file)
    expect(screen.getByText('Solo archivos PDF')).toBeInTheDocument()
  })

  it('ignores an empty selection', () => {
    const onFile = renderZone()

    fireEvent.change(screen.getByLabelText('Ficha RUT'), { target: { files: [] } })

    expect(onFile).not.toHaveBeenCalled()
  })

  it('highlights while dragging and accepts a dropped file', () => {
    const onFile = renderZone()
    const zone = screen.getByText('Arrastra tu archivo aquí').closest('label') as HTMLLabelElement
    const file = new File(['%PDF'], 'rut.pdf', { type: 'application/pdf' })

    fireEvent.dragOver(zone)
    expect(zone).toHaveClass('dragging')
    fireEvent.dragLeave(zone)
    expect(zone).not.toHaveClass('dragging')
    fireEvent.drop(zone, { dataTransfer: { files: [] } })
    expect(onFile).not.toHaveBeenCalled()
    fireEvent.drop(zone, { dataTransfer: { files: [file] } })
    expect(onFile).toHaveBeenCalledWith(file)
  })
})
