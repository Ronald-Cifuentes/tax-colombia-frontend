import type { FC } from 'react'
import { useLocation } from 'wouter'
import { translate as t } from '../texts'
import { PortalLayout } from '../../layouts'
import { signInOwner } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { PortalLoginForm } from '../PortalLoginForm'

export const OwnerLoginPage: FC = () => {
  const [, navigate] = useLocation()
  return (
    <PortalLayout brand={PORTAL_BRAND} title={t('portals.ownerLogin')}>
      <PortalLoginForm
        onSubmit={async password => {
          await signInOwner(password)
          navigate('/okownerlogin')
        }}
      />
    </PortalLayout>
  )
}
