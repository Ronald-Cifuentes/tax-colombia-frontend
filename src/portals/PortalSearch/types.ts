import type { SelectOption } from '../../design-system'

export interface PortalSearchProps {
  fields: readonly SelectOption[]
  field: string
  value: string
  onSearch: (field: string, value: string) => void
}
