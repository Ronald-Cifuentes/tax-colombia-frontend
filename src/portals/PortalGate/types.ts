import type { ReactNode } from 'react'

export interface PortalGateProps {
  check: () => Promise<unknown>
  checkKey: string
  failureTitle: string
  failureMessage: string
  children: ReactNode
}
