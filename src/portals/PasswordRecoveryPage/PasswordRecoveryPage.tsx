import type { FC } from 'react'
import { useParams } from 'wouter'
import { useRemoteData } from '../../api-client'
import { translate as t } from '../texts'
import { PortalMessage } from '../../layouts'
import { confirmPasswordRecovery, requestPasswordRecovery } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { noticeFrom } from '../functions'
import type { PasswordRecoveryPageProps } from './types'

export const PasswordRecoveryPage: FC<PasswordRecoveryPageProps> = ({ party }) => {
  const { owner = '', hash } = useParams<{ owner: string; hash?: string }>()
  const path = `${party === 'seller' ? 'sellers' : 'customers'}/${owner}`
  const outcome = useRemoteData(`recovery-${path}-${hash ?? ''}`, () =>
    hash ? confirmPasswordRecovery(path, hash) : requestPasswordRecovery(path)
  )
  const state = outcome.state.value
  if (state.status === 'loading') return null
  const fallbackTitle = hash ? t('portals.recoveryConfirmTitle') : t('portals.recoveryRequestTitle')
  const notice =
    state.status === 'ready'
      ? state.data
      : noticeFrom(state.error, { title: fallbackTitle, message: t('portals.recoveryFailed') })
  return (
    <PortalMessage
      brand={PORTAL_BRAND}
      title={notice.title}
      message={notice.message}
      backLabel={t('portals.back')}
    />
  )
}
