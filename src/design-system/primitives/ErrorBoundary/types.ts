import type { ReactNode } from 'react'

export interface ErrorBoundaryProps {
  children: ReactNode
  title: string
  reloadLabel: string
  onReload?: () => void
}

export interface ErrorBoundaryState {
  hasError: boolean
}
