import type { FilterField } from '../../design-system'
import { translate as t } from '../texts'

export const EVENT_FIELDS: readonly FilterField[] = [
  { key: 'number', label: t('events.fieldNumber'), control: 'text' },
  { key: 'prefix', label: t('events.fieldPrefix'), control: 'text' },
  { key: 'nit', label: t('events.fieldNit'), control: 'text' },
  { key: 'name', label: t('events.fieldName'), control: 'text' },
  { key: 'date', label: t('events.fieldDate'), control: 'date' },
]
