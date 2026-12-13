import type { ReactNode } from 'react'

type TabsVariant = 'pills' | 'document' | 'sub' | 'env' | 'line'

export interface TabItem {
  id: string
  label: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  items: readonly TabItem[]
  activeId: string
  onSelect: (id: string) => void
  label: string
  idPrefix: string
  variant: TabsVariant
  className?: string
}

export interface TabPanelProps {
  idPrefix: string
  tabId: string
  children: ReactNode
  className?: string
}
