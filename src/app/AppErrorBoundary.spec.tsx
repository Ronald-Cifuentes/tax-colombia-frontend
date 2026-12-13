import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { AppErrorBoundary } from './AppErrorBoundary'

function ThrowingChild(): ReactElement {
  throw new Error('Test error')
}

describe('AppErrorBoundary', () => {
  const originalConsoleError = console.error

  beforeEach(() => {
    console.error = jest.fn()
  })

  afterEach(() => {
    console.error = originalConsoleError
  })

  it('replaces a crashed screen with a Spanish recovery message', () => {
    render(
      <AppErrorBoundary>
        <ThrowingChild />
      </AppErrorBoundary>
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal')
    expect(screen.getByRole('button', { name: 'Recargar' })).toBeInTheDocument()
  })
})
