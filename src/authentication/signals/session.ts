import { signal } from '@preact/signals-react'
import type { SessionState } from '../types'

export const session = signal<SessionState>({ status: 'unknown' })
