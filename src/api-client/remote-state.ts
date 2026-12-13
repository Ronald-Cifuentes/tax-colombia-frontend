import type { RemoteState } from './types'

export function readyData<Data>(state: RemoteState<Data>): Data | null {
  return state.status === 'ready' ? state.data : null
}
