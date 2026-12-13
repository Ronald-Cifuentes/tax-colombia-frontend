import type { FC } from 'react'
import { useParams } from 'wouter'
import { errorMessage, useRemoteData } from '../../api-client'
import { fetchCompanyProfile } from '../../companies'
import { Alert } from '../../design-system'
import { translate as t } from '../texts'
import { EnablementWizard } from '../EnablementWizard'
import { EventEnablement } from '../EventEnablement'
import type { EnablementPageProps } from './types'

export const EnablementPage: FC<EnablementPageProps> = ({ family }) => {
  const { nit = '' } = useParams<{ nit: string }>()
  const profile = useRemoteData(`profile-${nit}`, () => fetchCompanyProfile(nit))
  const state = profile.state.value
  if (state.status === 'loading') return null
  if (state.status === 'failed') {
    return (
      <Alert tone='danger'>{t('common.loadFailed', { reason: errorMessage(state.error) })}</Alert>
    )
  }
  return family === 'event' ? (
    <EventEnablement company={state.data} onCompanyChanged={profile.reload} />
  ) : (
    <EnablementWizard company={state.data} scope={family} onCompanyChanged={profile.reload} />
  )
}
