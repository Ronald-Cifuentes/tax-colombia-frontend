import type { FC } from 'react'
import { Redirect, useParams, useSearchParams } from 'wouter'
import { errorMessage, useRemoteData } from '../../api-client'
import { Alert } from '../../design-system'
import { translate as t } from '../texts'
import { PublicLayout } from '../../layouts'
import { EventsTable } from '../../radian-events'
import { fetchSellerReceivedDocuments } from '../adapters/portals-api'
import { EVENT_SEARCH_FIELDS, PORTAL_BRAND } from '../consts'
import { isUnauthenticated, readSearch, writeSearch } from '../functions'
import { PortalSearch } from '../PortalSearch'
import styles from './styles.module.scss'

export const SellerEventsPage: FC = () => {
  const { nit = '' } = useParams<{ nit: string }>()
  const [search, setSearch] = useSearchParams()
  const query = readSearch(search)
  const listing = useRemoteData(`seller-events-${nit}-${search.toString()}`, () =>
    fetchSellerReceivedDocuments(nit, query)
  )
  const state = listing.state.value

  if (state.status === 'failed' && isUnauthenticated(state.error))
    return <Redirect to={`/sellerlogin/${nit}`} />

  return (
    <PublicLayout brand={PORTAL_BRAND}>
      <h2 className={styles.title}>{t('portals.sellerEvents', { nit })}</h2>
      {state.status === 'failed' && (
        <Alert tone='danger'>{t('common.loadFailed', { reason: errorMessage(state.error) })}</Alert>
      )}
      {state.status === 'ready' && (
        <EventsTable
          page={state.data}
          customerNit={nit}
          emptyMessage={t('portals.noDocuments')}
          search={
            <PortalSearch
              fields={EVENT_SEARCH_FIELDS}
              field={query.field}
              value={query.value}
              onSearch={(field, value) => setSearch(writeSearch({ field, value, page: 1 }))}
            />
          }
          onPage={page => setSearch(writeSearch({ ...query, page }))}
          onChanged={listing.reload}
        />
      )}
    </PublicLayout>
  )
}
