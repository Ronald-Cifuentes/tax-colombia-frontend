import type { FC } from 'react'
import { Redirect, useSearchParams } from 'wouter'
import { errorMessage, serverMessage, useRemoteData, toWire } from '../../api-client'
import { Alert, Pagination } from '../../design-system'
import { translate as t } from '../texts'
import { PublicLayout } from '../../layouts'
import { notify } from '../../notifications'
import { sendDocumentByEmail, sendPortalEvent } from '../adapters/portals-api'
import { PORTAL_BRAND, TACIT_ACCEPTANCE_EVENT } from '../consts'
import { isUnauthenticated, readSearch, writeSearch } from '../functions'
import { PortalDocumentsTable } from '../PortalDocumentsTable'
import { PortalSearch } from '../PortalSearch'
import type { PortalDocument } from '../types'
import type { PortalDocumentsViewProps } from './types'
import styles from './styles.module.scss'

export const PortalDocumentsView: FC<PortalDocumentsViewProps> = ({
  title,
  columns,
  fields,
  loginHref,
  companyNit,
  load,
}) => {
  const [search, setSearch] = useSearchParams()
  const query = readSearch(search)
  const listing = useRemoteData(`portal-${columns}-${companyNit ?? ''}-${search.toString()}`, () =>
    load(query)
  )
  const state = listing.state.value

  if (state.status === 'failed' && isUnauthenticated(state.error))
    return <Redirect to={loginHref} />

  const send = async (document: PortalDocument): Promise<void> => {
    try {
      const answer = await sendDocumentByEmail(
        toWire({
          companyIdnumber: companyNit ?? document.companyNit,
          prefix: document.prefix,
          number: document.number,
        })
      )
      notify(answer.success === false ? 'error' : 'success', answer.message)
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  const acceptTacitly = async (document: PortalDocument): Promise<void> => {
    try {
      const outcome = await sendPortalEvent(
        toWire({
          companyIdnumber: companyNit ?? document.companyNit,
          customerIdnumber: document.customer,
          prefix: document.prefix,
          docnumber: document.number,
          issuedate: document.dateIssue,
          eventcode: TACIT_ACCEPTANCE_EVENT,
        })
      )
      notify(outcome.success ? 'success' : 'error', outcome.message)
      listing.reload()
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  return (
    <PublicLayout brand={PORTAL_BRAND}>
      <div className={styles.container}>
        <h2 className={styles.title}>{title}</h2>
        {state.status === 'failed' && (
          <Alert tone='danger'>
            {t('common.loadFailed', { reason: errorMessage(state.error) })}
          </Alert>
        )}
        {state.status === 'ready' && state.data.documents.length === 0 && (
          <div>{t('portals.noDocuments')}</div>
        )}
        {state.status === 'ready' && state.data.documents.length > 0 && (
          <>
            <PortalSearch
              fields={fields}
              field={query.field}
              value={query.value}
              onSearch={(field, value) => setSearch(writeSearch({ field, value, page: 1 }))}
            />
            <PortalDocumentsTable
              documents={state.data.documents}
              columns={columns}
              companyNit={companyNit}
              onSend={document => void send(document)}
              onTacitAccept={document => void acceptTacitly(document)}
            />
            <Pagination
              currentPage={state.data.currentPage}
              lastPage={state.data.lastPage}
              onSelect={page => setSearch(writeSearch({ ...query, page }))}
              label={t('common.pagination')}
              previousLabel={t('common.previous')}
              nextLabel={t('common.next')}
            />
          </>
        )}
      </div>
    </PublicLayout>
  )
}
