import { render, screen } from '@testing-library/react'
import { PortalLayout } from './PortalLayout'

describe('PortalLayout', () => {
  it('frames the portal content in a titled panel under the brand bar', () => {
    render(
      <PortalLayout brand='APIDIAN' title='Ingreso para empresas'>
        <p>contenido</p>
      </PortalLayout>
    )

    expect(screen.getByRole('link', { name: 'APIDIAN' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('heading', { name: 'Ingreso para empresas' })).toBeInTheDocument()
    expect(screen.getByText('contenido')).toBeInTheDocument()
  })
})
