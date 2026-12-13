import type { TabItem } from '../../design-system'
import { translate as t } from '../texts'

export const SALES_TEMPLATE = '/xlsx/co-documents-batch.xlsx'

export const HEALTH_TEMPLATE = '/xlsx/co-documents-batch-health.xlsx'

export const BATCH_TABS: readonly TabItem[] = [
  { id: 'sales', label: t('documents.batchSalesTab') },
  { id: 'health', label: t('documents.batchHealthTab') },
]
