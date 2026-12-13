import type { ListColumn } from '../../design-system'
import { translate as t } from '../texts'
import type { CompanyRecord } from '../types'

export const RECORD_COLUMNS: readonly ListColumn<CompanyRecord>[] = [
  { key: 'key', label: '#', width: 80, render: record => record.key },
  {
    key: 'identification',
    label: t('companies.recordIdentification'),
    width: 180,
    render: record => record.identificationNumber,
  },
  { key: 'name', label: t('companies.recordName'), width: 180, render: record => record.name },
  { key: 'email', label: t('companies.recordEmail'), width: 180, render: record => record.email },
  { key: 'date', label: t('companies.recordDate'), width: 180, render: record => record.createdAt },
  { key: 'token', label: t('companies.recordToken'), width: 220, render: record => record.token },
]
