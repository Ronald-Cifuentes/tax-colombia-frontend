import { render, screen } from '@testing-library/react'
import { LinkButton } from './LinkButton'

describe('LinkButton', () => {
  it('renders a link styled as a button', () => {
    render(<LinkButton href='/home'>Volver</LinkButton>)

    const link = screen.getByRole('link', { name: 'Volver' })
    expect(link).toHaveAttribute('href', '/home')
    expect(link).toHaveClass('button', 'primary', 'md')
  })

  it('applies the requested appearance', () => {
    render(
      <LinkButton href='/x' variant='secondary' size='sm' target='_blank'>
        XML
      </LinkButton>
    )

    expect(screen.getByRole('link')).toHaveClass('secondary', 'sm')
    expect(screen.getByRole('link')).toHaveAttribute('target', '_blank')
  })
})
