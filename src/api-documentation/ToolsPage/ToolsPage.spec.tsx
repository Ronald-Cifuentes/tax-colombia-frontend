import { render, screen } from '@testing-library/react'
import { ToolsPage } from './ToolsPage'
import { politeRegion } from '../../testing/live-region'

describe('ToolsPage', () => {
  afterEach(() => {
    delete (globalThis as Record<string, unknown>).__DOCUMENTATION_URL__
  })

  it('embeds the configured documentation and links to it', () => {
    render(<ToolsPage />)

    expect(screen.getByTitle('Documentación')).toHaveAttribute(
      'src',
      'https://manual.facturalatam.com/apidian/instalacion'
    )
    expect(
      screen.getByRole('link', { name: 'Abrir documentación en nueva pestaña' })
    ).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('warns when the documentation address is not configured', () => {
    ;(globalThis as Record<string, unknown>).__DOCUMENTATION_URL__ = ''
    render(<ToolsPage />)

    expect(screen.getByText(politeRegion)).toHaveTextContent(
      'Falta configurar VITE_DOCUMENTATION_URL'
    )
    expect(screen.getByTitle('Documentación')).toHaveAttribute('src', 'about:blank')
  })
})
