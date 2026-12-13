import type { ExistingResolution, ResolutionDraft } from '../types'

export interface ResolutionStepProps {
  token: string
  existing: ExistingResolution | null
  onSkip: () => void
  onContinue: (draft: ResolutionDraft) => void
  onFinish: () => void
}
