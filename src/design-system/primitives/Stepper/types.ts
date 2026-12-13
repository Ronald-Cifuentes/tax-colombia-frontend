import type { ReactNode } from 'react'

export interface StepperProps {
  steps: readonly string[]
  current: number
  label: string
  icons?: readonly ReactNode[]
}
