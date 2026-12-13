import type { FC } from 'react'
import { Redirect, useParams } from 'wouter'
import { errorMessage, serverMessage, useRemoteData, toWire } from '../../api-client'
import { Alert, Panel } from '../../design-system'
import { translate as t } from '../texts'
import { PublicLayout } from '../../layouts'
import { notify } from '../../notifications'
import { fetchCustomerDocuments, sendDocumentByEmail } from '../adapters/portals-api'
import { PORTAL_BRAND } from '../consts'
import { isUnauthenticated } from '../functions'
import { PortalDocumentsTable } from '../PortalDocumentsTable'
import type { PortalDocument } from '../types'
import styles from './styles.module.scss'

export const CustomerDocumentsPage: FC = () => {
  const { nit = '', customer = '' } = useParams<{ nit: string; customer: string }>()
  const listing = useRemoteData(`customer-documents-${nit}-${customer}`, () =>
    fetchCustomerDocuments(nit, customer)
  )
  const state = listing.state.value

  if (state.status === 'failed' && isUnauthenticated(state.error))
    return <Redirect to={`/customerlogin/${nit}/${customer}`} />

  const send = async (document: PortalDocument): Promise<void> => {
    try {
      const answer = await sendDocumentByEmail(
        toWire({ companyIdnumber: nit, prefix: document.prefix, number: document.number })
      )
      notify(answer.success === false ? 'error' : 'success', answer.message)
    } catch (error) {
      notify('error', serverMessage(error, t('common.unexpectedError')))
    }
  }

  return (
    <PublicLayout brand={PORTAL_BRAND}>
      <header className={styles.header}>
        <h2 className={styles.title}>{t('portals.customerDocuments')}</h2>
        <span className={styles.muted}>{customer}</span>
      </header>
      <Panel>
        {state.status === 'failed' && (
          <Alert tone='danger'>
            {t('common.loadFailed', { reason: errorMessage(state.error) })}
          </Alert>
        )}
        {state.status === 'ready' && state.data.documents.length === 0 && (
          <Alert tone='info'>{t('portals.noDocuments')}</Alert>
        )}
        {state.status === 'ready' && state.data.documents.length > 0 && (
          <PortalDocumentsTable
            documents={state.data.documents}
            columns='customer'
            companyNit={nit}
            onSend={document => void send(document)}
          />
        )}
      </Panel>
    </PublicLayout>
  )
}
