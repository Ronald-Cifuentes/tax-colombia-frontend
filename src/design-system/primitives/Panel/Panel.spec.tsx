import { render, screen } from '@testing-library/react'
import { Panel } from './Panel'

describe('Panel', () => {
  it('frames its content and keeps the caller class', () => {
    render(
      <Panel className='filters' aria-label='filtros'>
        contenido
      </Panel>
    )

    const panel = screen.getByLabelText('filtros')
    expect(panel).toHaveClass('panel', 'filters')
    expect(panel).toHaveTextContent('contenido')
  })
})
