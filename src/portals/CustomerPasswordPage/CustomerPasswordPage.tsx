import type { FC } from 'react'
import { useParams } from 'wouter'
import { changeCustomerPassword } from '../adapters/portals-api'
import { PasswordResetForm } from '../PasswordResetForm'

export const CustomerPasswordPage: FC = () => {
  const { nit = '', customer = '' } = useParams<{ nit: string; customer: string }>()
  return <PasswordResetForm onSubmit={change => changeCustomerPassword(nit, customer, change)} />
}
