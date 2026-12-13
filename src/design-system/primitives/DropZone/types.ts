import type { ReactNode } from 'react'

export interface DropZoneProps {
  id: string
  accept: string
  label: string
  tip: ReactNode
  children: ReactNode
  onFile: (file: File) => void
}
