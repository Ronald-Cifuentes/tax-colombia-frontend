import type { FC } from 'react'
import { useParams } from 'wouter'
import { changeSellerPassword } from '../adapters/portals-api'
import { PasswordResetForm } from '../PasswordResetForm'

export const SellerPasswordPage: FC = () => {
  const { nit = '' } = useParams<{ nit: string }>()
  return <PasswordResetForm onSubmit={change => changeSellerPassword(nit, change)} />
}
