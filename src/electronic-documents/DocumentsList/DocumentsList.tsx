import type { FC, ReactElement } from 'react'
import { useSearchParams } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { readyData, useRemoteData } from '../../api-client'
import { fetchCatalogs } from '../../catalogs'
import {
  Alert,
  Card,
  DataTable,
  FilterBar,
  Pagination,
  type FilterValue,
} from '../../design-system'
import { translate as t } from '../texts'
import { fetchResolutions } from '../../resolutions'
import { fetchCompanyDocuments } from '../adapters/documents-api'
import type { DocumentPage } from '../types'
import { CREDIT_NOTE_TYPE_DOCUMENT_ID } from '../credit-note'
import { isAcceptedByDian } from '../dian-response'
import { DocumentDialogs } from '../DocumentModals'
import { DocumentRow } from '../DocumentRow'
import { DocumentsHeader } from '../DocumentsHeader'
import { SALES_INVOICE_TYPE } from './consts'
import { describeDocumentSearch, documentFilterFields, readQuery, writeQuery } from './functions'
import type { DocumentDialog, DocumentsListProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const DocumentsList: FC<DocumentsListProps> = ({ company, scope }) => {
  useSignals()
  const [search, setSearch] = useSearchParams()
  const query = readQuery(scope, search)
  const nit = company.identificationNumber
  const dialog = useSignal<DocumentDialog | null>(null)
  const listing = useRemoteData(`documents-${nit}-${scope}-${search.toString()}`, () =>
    fetchCompanyDocuments(nit, scope, query)
  )
  const catalogs = useRemoteData('type-documents', () => fetchCatalogs(['type_documents']))
  const creditResolutions = useRemoteData(`credit-resolutions-${nit}`, () =>
    fetchResolutions(nit, [CREDIT_NOTE_TYPE_DOCUMENT_ID])
  )
  const page = readyData(listing.state.value)
  const fields = documentFilterFields(scope, readyData(catalogs.state.value)?.type_documents ?? [])
  const resolutions = readyData(creditResolutions.state.value)?.resolutions ?? []
  const filter: FilterValue = { field: query.field, term: query.term, to: query.to }
  const { field, searching, display } = describeDocumentSearch(fields, query)

  const applySearch = (next: FilterValue): void =>
    setSearch(writeQuery(scope, search, { ...next, page: 1 }))

  const canCreditNote = (typeDocumentId: number, response: unknown): boolean =>
    typeDocumentId === SALES_INVOICE_TYPE && resolutions.length > 0 && isAcceptedByDian(response)

  const results = (current: DocumentPage): ReactElement =>
    current.documents.length === 0 ? (
      <div className={styles.empty}>
        <Alert tone='info' className={styles.emptyAlert}>
          {searching
            ? t('documents.noMatches', { value: display, label: field?.label ?? query.field })
            : t(`documents.empty.${scope}`)}
        </Alert>
      </div>
    ) : (
      <Card className={styles.card}>
        <DataTable size='sm' label={t('documents.tableLabel')}>
          <thead>
            <tr>
              <th>#</th>
              <th>{t('documents.dian')}</th>
              <th>{t('documents.downloads')}</th>
              <th>{t('documents.ambient')}</th>
              <th>{t('documents.valid')}</th>
              <th>{t('documents.date')}</th>
              <th>{t('documents.number')}</th>
              <th>{t('documents.client')}</th>
              <th>{t('documents.typeDocumentColumn')}</th>
              <th className={styles.amount}>{t('documents.tax')}</th>
              <th className={styles.amount}>{t('documents.subtotal')}</th>
              <th className={styles.amount}>{t('documents.total')}</th>
              <th>{t('common.actionsColumn')}</th>
            </tr>
          </thead>
          <tbody>
            {current.documents.map((document, index) => (
              <DocumentRow
                key={document.id}
                document={document}
                position={index + 1}
                canCreditNote={canCreditNote(document.typeDocumentId, document.responseDian)}
                onOpen={next => setSignal(dialog, next)}
              />
            ))}
          </tbody>
        </DataTable>
        <div className={styles.footer}>
          <Pagination
            currentPage={current.currentPage}
            lastPage={current.lastPage}
            onSelect={next => setSearch(writeQuery(scope, search, { ...query, page: next }))}
            label={t('common.pagination')}
            previousLabel={t('common.previous')}
            nextLabel={t('common.next')}
          />
        </div>
      </Card>
    )

  return (
    <>
      <DocumentsHeader
        company={company}
        scope={scope}
        onBulkUpload={() => setSignal(dialog, { kind: 'bulk' })}
      />
      <FilterBar
        fields={fields}
        value={filter}
        total={page?.total ?? 0}
        labels={{
          field: t('documents.searchField'),
          value: t('documents.searchValue'),
          valuePlaceholder: t('documents.searchPlaceholder'),
          from: t('documents.from'),
          to: t('documents.to'),
          search: t('common.search'),
          clear: t('documents.clear'),
          clearTitle: t('documents.clearTitle'),
          results: (total, label, value) => t('documents.results', { total, label, value }),
        }}
        onSearch={applySearch}
        onClear={() =>
          setSearch(writeQuery(scope, search, { field: query.field, term: '', to: '', page: 1 }))
        }
      />
      {page && results(page)}
      <DocumentDialogs
        dialog={dialog.value}
        company={company}
        documents={page?.documents ?? []}
        creditResolutions={resolutions}
        onClose={() => setSignal(dialog, null)}
        onChanged={listing.reload}
      />
    </>
  )
}
