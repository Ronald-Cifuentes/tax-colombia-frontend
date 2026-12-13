import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useSignal, type ReadonlySignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import type { RemoteState } from './types'
import { setSignal } from '../local-state'

export interface RemoteData<T> {
  state: ReadonlySignal<RemoteState<T>>
  reload: () => void
}

export function useRemoteData<T>(key: string, load: () => Promise<T>): RemoteData<T> {
  useSignals()
  const state = useSignal<RemoteState<T>>({ status: 'loading' })
  const ticket = useRef(0)
  const latestLoad = useRef(load)

  useLayoutEffect(() => {
    latestLoad.current = load
  })

  const run = useCallback((): void => {
    ticket.current += 1
    const current = ticket.current
    setSignal(state, { status: 'loading' })
    latestLoad.current().then(
      data => {
        if (current === ticket.current) setSignal(state, { status: 'ready', data })
      },
      error => {
        if (current === ticket.current) setSignal(state, { status: 'failed', error })
      }
    )
  }, [state])

  useEffect(() => {
    const tickets = ticket
    run()
    return (): void => {
      tickets.current += 1
    }
  }, [key, run])

  return { state, reload: run }
}
