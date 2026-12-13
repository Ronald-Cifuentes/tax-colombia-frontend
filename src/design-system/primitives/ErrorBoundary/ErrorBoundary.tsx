import { Component, type ReactNode } from 'react'
import { reloadPage } from './functions'
import type { ErrorBoundaryProps, ErrorBoundaryState } from './types'

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render(): ReactNode {
    const { title, reloadLabel, onReload = reloadPage, children } = this.props

    if (!this.state.hasError) {
      return children
    }

    return (
      <div role='alert'>
        {title}
        <button onClick={onReload}>{reloadLabel}</button>
      </div>
    )
  }
}
