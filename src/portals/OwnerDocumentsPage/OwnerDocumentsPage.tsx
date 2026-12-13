import type { FC } from 'react'
import { translate as t } from '../texts'
import { fetchOwnerDocuments } from '../adapters/portals-api'
import { OWNER_SEARCH_FIELDS } from '../consts'
import { PortalDocumentsView } from '../PortalDocumentsView'

export const OwnerDocumentsPage: FC = () => (
  <PortalDocumentsView
    title={t('portals.ownerDocuments')}
    columns='owner'
    fields={OWNER_SEARCH_FIELDS}
    loginHref='/ownerapilogin'
    load={fetchOwnerDocuments}
  />
)
