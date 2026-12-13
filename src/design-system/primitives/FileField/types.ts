import type { ReactNode } from 'react'

export interface FileFieldProps {
  id: string
  label: ReactNode
  placeholder: string
  buttonLabel: string
  fileName: string | null
  accept?: string
  help?: ReactNode
  onSelect: (file: File | null, input: HTMLInputElement) => void
}
