import type { ReactNode } from 'react'
import type { AdminUser } from '../types'

export interface RequireSessionProps {
  children: (user: AdminUser) => ReactNode
}
