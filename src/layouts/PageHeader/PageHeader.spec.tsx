import { render, screen } from '@testing-library/react'
import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('titles the page', () => {
    render(<PageHeader title='Listado de Empresas' />)

    expect(
      screen.getByRole('heading', { level: 2, name: 'Listado de Empresas' })
    ).toBeInTheDocument()
    expect(screen.getByRole('banner')).toHaveClass('pageHeader')
  })

  it('adds a subtitle on its own line and the page actions', () => {
    render(
      <PageHeader
        title='Configuración de Correo'
        subtitle={<span>ORACLE TEST SAS</span>}
        actions={<a href='/home'>Volver</a>}
        className='mail'
      />
    )

    expect(screen.getByText('ORACLE TEST SAS').previousElementSibling?.tagName).toBe('BR')
    expect(screen.getByRole('link', { name: 'Volver' }).parentElement).toHaveClass('actions')
    expect(screen.getByRole('banner')).toHaveClass('mail')
  })
})
