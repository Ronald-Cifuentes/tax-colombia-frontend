import { request } from '../api-client'
import type { Tax } from './types'

export function fetchTaxes(): Promise<Tax[]> {
  return request<Tax[]>('/admin-api/taxes')
}
