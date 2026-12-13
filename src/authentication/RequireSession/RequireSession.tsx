import type { FC } from 'react'
import { Redirect } from 'wouter'
import { useSession } from '../hooks'
import type { RequireSessionProps } from './types'

export const RequireSession: FC<RequireSessionProps> = ({ children }) => {
  const current = useSession()
  if (current.status === 'unknown') return null
  if (current.status === 'anonymous') return <Redirect to='/login' replace />
  return <>{children(current.user)}</>
}
