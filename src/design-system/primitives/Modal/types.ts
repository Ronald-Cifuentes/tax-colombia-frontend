import type { ReactNode } from 'react'

type ModalSize = 'md' | 'lg' | 'xl'

export interface ModalProps {
  isOpen: boolean
  title: ReactNode
  onClose: () => void
  closeLabel: string
  children: ReactNode
  footer?: ReactNode
  headerExtra?: ReactNode
  size?: ModalSize
}
