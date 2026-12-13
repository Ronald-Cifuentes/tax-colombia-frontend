import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { TbBook } from 'react-icons/tb'
import { AdminLayout } from './AdminLayout'

function renderLayout(): ReturnType<typeof memoryLocation> {
  const location = memoryLocation({ path: '/home', record: true })
  render(
    <Router hook={location.hook}>
      <AdminLayout
        brand={{ title: 'Apidian Community Edition', subtitle: 'Menu', href: '/home' }}
        navigationLabel='Menú principal'
        menuToggleLabel='Mostrar u ocultar el menú'
        account={<span>AD</span>}
        identity={<span>ORACLE TEST SAS</span>}
        menu={[
          { id: 'companies', label: 'Empresas', href: '/home', icon: TbBook, isActive: true },
          { id: 'tools', label: 'Documentación', href: '/tools', icon: TbBook, isActive: false },
          {
            id: 'logs',
            label: 'Logs',
            href: '/logs',
            icon: TbBook,
            isActive: false,
            opensInNewTab: true,
          },
        ]}
      >
        <p>contenido</p>
      </AdminLayout>
    </Router>
  )
  return location
}

describe('AdminLayout', () => {
  it('frames the page with the brand, the menu, the account and the identity', () => {
    renderLayout()

    expect(screen.getByRole('link', { name: /Apidian Community Edition/ })).toHaveAttribute(
      'href',
      '/home'
    )
    expect(screen.getByText('AD')).toBeInTheDocument()
    expect(screen.getByText('ORACLE TEST SAS')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('contenido')
  })

  it('marks the active entry as the current page', () => {
    renderLayout()

    expect(screen.getByRole('link', { name: 'Empresas' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Documentación' })).not.toHaveAttribute('aria-current')
  })

  it('opens external entries in a new tab', () => {
    renderLayout()

    expect(screen.getByRole('link', { name: 'Logs' })).toHaveAttribute('target', '_blank')
  })

  it('navigates within the application', async () => {
    const location = renderLayout()

    await userEvent.click(screen.getByRole('link', { name: 'Documentación' }))

    expect(location.history[location.history.length - 1]).toBe('/tools')
  })

  it('toggles the menu on small screens and closes it with escape', async () => {
    renderLayout()
    const toggle = screen.getByRole('button', { name: 'Mostrar u ocultar el menú' })

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById('sidebar-left')).toHaveClass('open')

    await userEvent.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes the menu after choosing an entry', async () => {
    renderLayout()
    const toggle = screen.getByRole('button', { name: 'Mostrar u ocultar el menú' })
    await userEvent.click(toggle)

    await userEvent.click(screen.getByRole('link', { name: 'Documentación' }))

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})
