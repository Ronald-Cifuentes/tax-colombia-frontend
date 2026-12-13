type FilterControl = 'text' | 'date' | 'select'

export interface FilterField {
  key: string
  label: string
  control: FilterControl
  options?: readonly { value: string; label: string }[]
}

export interface FilterValue {
  field: string
  term: string
  to: string
}

interface FilterBarLabels {
  field: string
  value: string
  valuePlaceholder: string
  from: string
  to: string
  search: string
  clear: string
  clearTitle: string
  results: (total: number, fieldLabel: string, display: string) => string
}

export interface FilterBarProps {
  fields: readonly FilterField[]
  value: FilterValue
  total: number
  labels: FilterBarLabels
  onSearch: (value: FilterValue) => void
  onClear: () => void
}
