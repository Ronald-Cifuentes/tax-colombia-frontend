import { render, screen } from '@testing-library/react'
import { Badge } from './Badge'

describe('Badge', () => {
  it('labels its content with the requested tone', () => {
    render(
      <Badge tone='warning' title='ambiente' className='env'>
        Ambiente: Habilitación
      </Badge>
    )

    const badge = screen.getByText('Ambiente: Habilitación')
    expect(badge).toHaveClass('badge', 'warning', 'env')
    expect(badge).toHaveAttribute('title', 'ambiente')
  })
})
