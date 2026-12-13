import { request } from '../../api-client'
import type { CatalogEntry, CatalogName, Catalogs } from '../types'

interface CatalogEntryPayload {
  id: number
  name: string
  code?: string
  department_id?: number
}

function toEntry(entry: CatalogEntryPayload): CatalogEntry {
  return {
    id: entry.id,
    name: entry.name,
    ...(entry.code === undefined ? {} : { code: entry.code }),
    ...(entry.department_id === undefined ? {} : { departmentId: entry.department_id }),
  }
}

export async function fetchCatalogs<N extends CatalogName>(
  names: readonly N[]
): Promise<Catalogs<N>> {
  const payload = await request<Record<N, CatalogEntryPayload[]>>('/admin-api/catalogs', {
    query: { names: names.join(',') },
  })
  return Object.fromEntries(
    names.map(name => [name, payload[name].map(toEntry)])
  ) as unknown as Catalogs<N>
}
