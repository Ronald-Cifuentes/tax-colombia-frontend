import type { ReactNode } from 'react'

export interface ActionMenuItem {
  id: string
  label: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  dividerBefore?: boolean
  onSelect?: () => void
}

export interface ActionMenuProps {
  label: string
  trigger: ReactNode
  items: readonly ActionMenuItem[]
  heading?: ReactNode
  className?: string
  triggerClassName?: string
}
