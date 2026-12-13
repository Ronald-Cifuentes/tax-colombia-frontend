import type { ResolutionFormProps } from '../ResolutionForm'

export interface ResolutionFormModalProps extends Omit<
  ResolutionFormProps,
  'formId' | 'busy' | 'children'
> {
  isOpen: boolean
  title: string
  onClose: () => void
}
