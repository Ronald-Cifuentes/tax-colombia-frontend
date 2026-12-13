import type { ListColumn } from '../../design-system'
import { translate as t } from '../texts'
import type { DocumentRecord } from '../types'

export const DOCUMENT_COLUMNS: readonly Omit<ListColumn<DocumentRecord>, 'render'>[] = [
  { key: 'key', label: '#', width: 80 },
  { key: 'number', label: t('documents.recordNumber'), width: 100 },
  { key: 'client', label: t('documents.recordClient'), width: 180 },
  { key: 'currency', label: t('documents.recordCurrency'), width: 180 },
  { key: 'date', label: t('documents.recordDate'), width: 180 },
  { key: 'sale', label: t('documents.recordSale'), width: 150 },
  { key: 'totalDiscount', label: t('documents.recordDiscount'), width: 150 },
  { key: 'totalTax', label: t('documents.recordTax'), width: 150 },
  { key: 'subtotal', label: t('documents.recordSubtotal'), width: 150 },
  { key: 'total', label: t('documents.recordTotal'), width: 150 },
]
