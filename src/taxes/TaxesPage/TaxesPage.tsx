import type { FC } from 'react'
import { useRemoteData } from '../../api-client'
import { ListTable, TitledPanel } from '../../design-system'
import { translate as t } from '../texts'
import { fetchTaxes } from '../taxes-api'
import { TAX_COLUMNS } from './consts'

export const TaxesPage: FC = () => {
  const { state } = useRemoteData('taxes', fetchTaxes)
  const current = state.value

  return (
    <TitledPanel title={t('taxes.title')}>
      <ListTable
        label={t('taxes.title')}
        columns={TAX_COLUMNS}
        rows={current.status === 'ready' ? current.data : []}
        rowKey={tax => tax.id}
        emptyText={t('common.noData')}
        striped
      />
    </TitledPanel>
  )
}
