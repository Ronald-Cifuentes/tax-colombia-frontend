import { render, screen } from '@testing-library/react'
import { Card } from './Card'

describe('Card', () => {
  it('groups related content', () => {
    render(
      <Card className='listing' aria-label='empresas'>
        tabla
      </Card>
    )

    expect(screen.getByLabelText('empresas')).toHaveClass('card', 'listing')
  })
})
