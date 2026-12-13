import type { ReactNode } from 'react'

export type MenuKind = 'default' | 'company'

export interface AdminAreaProps {
  menu: MenuKind
  children: ReactNode
}
