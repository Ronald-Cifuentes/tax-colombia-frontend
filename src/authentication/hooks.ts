import { useEffect } from 'react'
import { useSignals } from '@preact/signals-react/runtime'
import { restoreSession } from './session-actions'
import { session } from './signals/session'
import type { SessionState } from './types'
import { setSignal } from '../local-state'

export function useSession(): SessionState {
  useSignals()
  const current = session.value
  useEffect(() => {
    if (current.status === 'unknown') {
      restoreSession().catch(() => {
        setSignal(session, { status: 'anonymous' })
      })
    }
  }, [current.status])
  return current
}
