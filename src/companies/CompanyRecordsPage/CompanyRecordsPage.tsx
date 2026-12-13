import type { FC } from 'react'
import { useRemoteData } from '../../api-client'
import { ListTable, TitledPanel } from '../../design-system'
import { translate as t } from '../texts'
import { fetchCompanyRecords } from '../adapters/companies-api'
import { RECORD_COLUMNS } from './consts'

export const CompanyRecordsPage: FC = () => {
  const { state } = useRemoteData('company-records', fetchCompanyRecords)
  const current = state.value

  return (
    <TitledPanel title={t('companies.recordsTitle')}>
      <ListTable
        label={t('companies.recordsTitle')}
        columns={RECORD_COLUMNS}
        rows={current.status === 'ready' ? current.data : []}
        rowKey={record => record.key}
        emptyText={t('common.noData')}
      />
    </TitledPanel>
  )
}
