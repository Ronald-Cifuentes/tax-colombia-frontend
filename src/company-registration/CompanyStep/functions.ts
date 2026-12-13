import type { SelectOption } from '../../design-system'
import type { CatalogEntry } from '../../catalogs'

export function toOptions(entries: readonly CatalogEntry[]): SelectOption[] {
  return entries.map(entry => ({ value: entry.id, label: entry.name }))
}
