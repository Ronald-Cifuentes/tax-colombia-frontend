import type { FC } from 'react'
import { changeOwnerPassword } from '../adapters/portals-api'
import { PasswordResetForm } from '../PasswordResetForm'

export const OwnerPasswordPage: FC = () => <PasswordResetForm onSubmit={changeOwnerPassword} />
