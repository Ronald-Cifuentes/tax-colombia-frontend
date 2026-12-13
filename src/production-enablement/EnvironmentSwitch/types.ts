import type { EnvironmentStatus } from '../../companies'
import type { EnablementScope } from '../types'

export interface EnvironmentSwitchProps {
  nit: string
  scope: EnablementScope
  status: EnvironmentStatus
  onChanged: (message: string) => void
  onFailed: (message: string) => void
}
