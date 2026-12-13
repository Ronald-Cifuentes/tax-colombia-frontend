import type { FC } from 'react'
import { useRemoteData } from '../../api-client'
import { translate as t } from '../texts'
import { PortalMessage } from '../../layouts'
import { PORTAL_BRAND } from '../consts'
import { noticeFrom } from '../functions'
import type { PortalGateProps } from './types'

export const PortalGate: FC<PortalGateProps> = ({
  check,
  checkKey,
  failureTitle,
  failureMessage,
  children,
}) => {
  const access = useRemoteData(checkKey, check)
  const state = access.state.value
  if (state.status === 'loading') return null
  if (state.status === 'failed') {
    const notice = noticeFrom(state.error, { title: failureTitle, message: failureMessage })
    return (
      <PortalMessage
        brand={PORTAL_BRAND}
        title={notice.title}
        message={notice.message}
        backLabel={t('portals.back')}
      />
    )
  }
  return <>{children}</>
}
