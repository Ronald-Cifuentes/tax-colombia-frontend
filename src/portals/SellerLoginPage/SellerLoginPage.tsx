import type { FC } from 'react'
import { useLocation, useParams } from 'wouter'
import { translate as t } from '../texts'
import { PortalLayout } from '../../layouts'
import { checkSellerAccess, signInSeller } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { PortalGate } from '../PortalGate'
import { PortalLoginForm } from '../PortalLoginForm'

export const SellerLoginPage: FC = () => {
  const { nit = '' } = useParams<{ nit: string }>()
  const [, navigate] = useLocation()
  return (
    <PortalGate
      check={() => checkSellerAccess(nit)}
      checkKey={`seller-access-${nit}`}
      failureTitle={t('portals.sellerLoginError')}
      failureMessage={t('portals.sellerUnknown')}
    >
      <PortalLayout brand={PORTAL_BRAND} title={t('portals.sellerLogin')}>
        <PortalLoginForm
          forgotHref={`/retrieve-password-seller/${nit}`}
          onSubmit={async password => {
            await signInSeller(nit, password)
            navigate(`/oksellerlogin/${nit}`)
          }}
        />
      </PortalLayout>
    </PortalGate>
  )
}
