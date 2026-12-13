import { render, screen } from '@testing-library/react'
import { PublicLayout } from './PublicLayout'

describe('PublicLayout', () => {
  it('shows the guest brand above the page content', () => {
    render(
      <PublicLayout brand='APIDIAN'>
        <h2>Documentos</h2>
      </PublicLayout>
    )

    expect(screen.getByText('APIDIAN')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('Documentos')
  })
})
