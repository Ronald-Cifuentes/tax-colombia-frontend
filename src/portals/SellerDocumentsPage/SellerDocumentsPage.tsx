import type { FC } from 'react'
import { useParams } from 'wouter'
import { translate as t } from '../texts'
import { fetchSellerDocuments } from '../adapters/portals-api'
import { SELLER_SEARCH_FIELDS } from '../consts'
import { PortalDocumentsView } from '../PortalDocumentsView'

export const SellerDocumentsPage: FC = () => {
  const { nit = '' } = useParams<{ nit: string }>()
  return (
    <PortalDocumentsView
      title={t('portals.sellerDocuments', { nit })}
      columns='seller'
      fields={SELLER_SEARCH_FIELDS}
      loginHref={`/sellerlogin/${nit}`}
      companyNit={nit}
      load={query => fetchSellerDocuments(nit, query)}
    />
  )
}
