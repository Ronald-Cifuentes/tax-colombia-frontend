import type { FC } from 'react'
import { FaDownload } from 'react-icons/fa'
import { resolveUrl, useRemoteData } from '../../api-client'
import { LinkButton, ListTable, TitledPanel, type ListColumn } from '../../design-system'
import { translate as t } from '../texts'
import { fetchDocumentRecords } from '../adapters/documents-api'
import type { DocumentRecord } from '../types'
import { DOCUMENT_COLUMNS } from './consts'

export const DocumentRecordsPage: FC = () => {
  const { state } = useRemoteData('document-records', fetchDocumentRecords)
  const current = state.value
  const download = (kind: 'xml' | 'pdf'): ListColumn<DocumentRecord> => ({
    key: kind,
    label: kind.toUpperCase(),
    width: 120,
    pinned: true,
    render: record => (
      <LinkButton
        size='xs'
        variant='info'
        href={resolveUrl(`/admin-api/documents/download/${kind}/${record[kind]}`)}
        target='_blank'
        aria-label={`${kind.toUpperCase()} ${record.number}`}
      >
        <FaDownload aria-hidden='true' />
      </LinkButton>
    ),
  })
  const columns: ListColumn<DocumentRecord>[] = [
    ...DOCUMENT_COLUMNS.map(column => ({
      ...column,
      render: (record: DocumentRecord) => record[column.key as keyof DocumentRecord],
    })),
    download('xml'),
    download('pdf'),
  ]

  return (
    <TitledPanel title={t('documents.recordsTitle')}>
      <ListTable
        label={t('documents.recordsTitle')}
        columns={columns}
        rows={current.status === 'ready' ? current.data : []}
        rowKey={record => record.key}
        emptyText={t('common.noData')}
      />
    </TitledPanel>
  )
}
