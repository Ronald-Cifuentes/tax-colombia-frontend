import type { ReactNode } from 'react'

export interface DataTableProps {
  children: ReactNode
  size?: 'md' | 'sm'
  label?: string
  className?: string
}
