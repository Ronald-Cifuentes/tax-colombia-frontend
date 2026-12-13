import type { ReactNode } from 'react'

type AlertTone = 'success' | 'info' | 'warning' | 'danger'

export interface AlertProps {
  tone: AlertTone
  children: ReactNode
  onDismiss?: () => void
  dismissLabel?: string
  className?: string
}
