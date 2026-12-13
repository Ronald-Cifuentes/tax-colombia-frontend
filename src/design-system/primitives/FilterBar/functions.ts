import type { FilterField, FilterValue } from './types'

export function activeField(fields: readonly FilterField[], key: string): FilterField {
  return fields.find(field => field.key === key) ?? fields[0]
}

export function hasSearch(field: FilterField, value: FilterValue): boolean {
  return value.term !== '' || (field.control === 'date' && value.to !== '')
}

export function searchDisplay(field: FilterField, value: FilterValue): string {
  if (field.control === 'select') {
    return field.options?.find(option => option.value === value.term)?.label ?? value.term
  }
  if (field.control === 'date' && value.term && value.to) return `${value.term} a ${value.to}`
  return value.term || value.to
}
