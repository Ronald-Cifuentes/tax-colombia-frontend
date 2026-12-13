import type { ListColumn } from '../../design-system'
import { translate as t } from '../texts'
import type { Tax } from '../types'

export const TAX_COLUMNS: readonly ListColumn<Tax>[] = [
  { key: 'id', label: '#', width: 180, render: tax => tax.id },
  { key: 'name', label: t('taxes.name'), width: 220, render: tax => tax.name },
  { key: 'description', label: t('taxes.description'), width: 220, render: tax => tax.description },
  { key: 'code', label: t('taxes.code'), width: 220, render: tax => tax.code },
]
