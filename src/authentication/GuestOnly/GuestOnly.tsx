import type { FC } from 'react'
import { Redirect } from 'wouter'
import { useSession } from '../hooks'
import type { GuestOnlyProps } from './types'

export const GuestOnly: FC<GuestOnlyProps> = ({ children }) => {
  const current = useSession()
  if (current.status === 'unknown') return null
  if (current.status === 'authenticated') return <Redirect to='/home' replace />
  return <>{children}</>
}
