import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'

export interface MenuEntry {
  id: string
  label: string
  href: string
  icon: IconType
  isActive: boolean
  opensInNewTab?: boolean
}

export interface Brand {
  title: string
  subtitle: string
  href: string
}

export interface AdminLayoutProps {
  brand: Brand
  menu: readonly MenuEntry[]
  navigationLabel: string
  menuToggleLabel: string
  account: ReactNode
  identity?: ReactNode
  children: ReactNode
}
