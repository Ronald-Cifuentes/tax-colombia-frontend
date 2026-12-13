import type { WizardSession } from '../types'

export interface CompanyStepProps {
  onCreated: (session: WizardSession) => void
}

export type FieldSpan = 'half' | 'quarter' | 'threeQuarters' | 'third'
