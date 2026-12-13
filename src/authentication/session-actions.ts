import { closeSession, fetchCurrentUser, openSession } from './adapters/session-api'
import { session } from './signals/session'
import type { Credentials } from './types'
import { setSignal } from '../local-state'

export async function restoreSession(): Promise<void> {
  const user = await fetchCurrentUser()
  setSignal(session, user ? { status: 'authenticated', user } : { status: 'anonymous' })
}

export async function signIn(credentials: Credentials): Promise<void> {
  setSignal(session, { status: 'authenticated', user: await openSession(credentials) })
}

export async function signOut(): Promise<void> {
  await closeSession()
  setSignal(session, { status: 'anonymous' })
}
