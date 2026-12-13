import type { ReactNode } from 'react'

type BadgeTone = 'warning' | 'success' | 'danger' | 'secondary' | 'enterprise'

export interface BadgeProps {
  tone: BadgeTone
  children: ReactNode
  title?: string
  className?: string
}
