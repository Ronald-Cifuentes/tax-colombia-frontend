import type { PasswordChange, PortalNotice } from '../types'

export interface PasswordResetFormProps {
  onSubmit: (change: PasswordChange) => Promise<PortalNotice>
}
