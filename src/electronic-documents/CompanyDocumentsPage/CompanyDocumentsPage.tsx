import type { FC } from 'react'
import { useParams } from 'wouter'
import { errorMessage, useRemoteData } from '../../api-client'
import { fetchCompanyProfile } from '../../companies'
import { Alert } from '../../design-system'
import { translate as t } from '../texts'
import { DocumentsList } from '../DocumentsList'

export const CompanyDocumentsPage: FC = () => {
  const { nit = '' } = useParams<{ nit: string }>()
  const { state } = useRemoteData(`profile-${nit}`, () => fetchCompanyProfile(nit))
  const current = state.value
  if (current.status === 'loading') return null
  if (current.status === 'failed') {
    return (
      <Alert tone='danger'>{t('common.loadFailed', { reason: errorMessage(current.error) })}</Alert>
    )
  }
  return <DocumentsList company={current.data} scope='all' />
}
