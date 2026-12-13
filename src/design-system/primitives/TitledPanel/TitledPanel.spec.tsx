import { render, screen } from '@testing-library/react'
import { TitledPanel } from './TitledPanel'

describe('TitledPanel', () => {
  it('heads its content with a title band', () => {
    render(<TitledPanel title='Lista de Impuesto'>tabla</TitledPanel>)

    expect(screen.getByRole('banner')).toHaveTextContent('Lista de Impuesto')
    expect(screen.getByText('tabla')).toHaveClass('panel')
  })
})
