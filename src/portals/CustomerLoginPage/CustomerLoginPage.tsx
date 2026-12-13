import type { FC } from 'react'
import { useLocation, useParams } from 'wouter'
import { translate as t } from '../texts'
import { PortalLayout } from '../../layouts'
import { checkCustomerAccess, signInCustomer } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { PortalGate } from '../PortalGate'
import { PortalLoginForm } from '../PortalLoginForm'

export const CustomerLoginPage: FC = () => {
  const { nit = '', customer = '' } = useParams<{ nit: string; customer: string }>()
  const [, navigate] = useLocation()
  return (
    <PortalGate
      check={() => checkCustomerAccess(nit, customer)}
      checkKey={`customer-access-${nit}-${customer}`}
      failureTitle={t('portals.customerLoginError')}
      failureMessage={t('portals.customerUnknown')}
    >
      <PortalLayout brand={PORTAL_BRAND} title={t('portals.customerLogin')}>
        <PortalLoginForm
          forgotHref={`/retrieve-password/${customer}`}
          onSubmit={async password => {
            await signInCustomer(nit, customer, password)
            navigate(`/okcustomerlogin/${nit}/${customer}`)
          }}
        />
      </PortalLayout>
    </PortalGate>
  )
}
