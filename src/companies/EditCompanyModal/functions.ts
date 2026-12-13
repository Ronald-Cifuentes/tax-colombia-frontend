import type { CatalogEntry } from '../../catalogs'
import type { SelectOption } from '../../design-system'

export function toOptions(entries: readonly CatalogEntry[] | undefined): SelectOption[] {
  return (entries ?? []).map(entry => ({ value: entry.id, label: entry.name }))
}

export function formatExpiry(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}
