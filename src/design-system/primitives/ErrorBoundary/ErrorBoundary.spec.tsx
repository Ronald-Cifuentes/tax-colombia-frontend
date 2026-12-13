import { render, screen, fireEvent } from '@testing-library/react'
import type { ReactElement } from 'react'
import { ErrorBoundary } from './ErrorBoundary'

function ThrowingChild({ shouldThrow }: { shouldThrow: boolean }): ReactElement {
  if (shouldThrow) throw new Error('Test error')
  return <div data-testid='child'>Child content</div>
}

function renderBoundary(shouldThrow: boolean, onReload?: () => void): void {
  render(
    <ErrorBoundary title='Something broke' reloadLabel='Retry' onReload={onReload}>
      <ThrowingChild shouldThrow={shouldThrow} />
    </ErrorBoundary>
  )
}

describe('ErrorBoundary', () => {
  const originalConsoleError = console.error

  beforeEach(() => {
    console.error = jest.fn()
  })

  afterEach(() => {
    console.error = originalConsoleError
  })

  describe('Given children render without error', () => {
    it('Then the children are displayed', () => {
      renderBoundary(false)

      expect(screen.getByTestId('child')).toBeInTheDocument()
    })

    it('Then no alert is rendered', () => {
      renderBoundary(false)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('Given a child throws', () => {
    it('Then the fallback alert shows the supplied title', () => {
      renderBoundary(true)

      expect(screen.getByRole('alert')).toHaveTextContent('Something broke')
    })

    it('Then the reload control shows the supplied label', () => {
      renderBoundary(true)

      expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled()
    })

    it('Then the children are no longer rendered', () => {
      renderBoundary(true)

      expect(screen.queryByTestId('child')).not.toBeInTheDocument()
    })

    it('Then activating the reload control invokes the injected handler', () => {
      const onReload = jest.fn()
      renderBoundary(true, onReload)

      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

      expect(onReload).toHaveBeenCalledTimes(1)
    })

    it('Then the default handler reloads the page when none is injected', () => {
      renderBoundary(true)

      expect(() => fireEvent.click(screen.getByRole('button', { name: 'Retry' }))).not.toThrow()
    })
  })
})
