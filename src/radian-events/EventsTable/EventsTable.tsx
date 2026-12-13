import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCircle, FaDownload, FaRss } from 'react-icons/fa'
import { errorMessage, serverMessage } from '../../api-client'
import { saveFile } from '../../browser'
import { DataTable, Pagination, Spinner } from '../../design-system'
import { translate as t } from '../texts'
import { downloadReceivedFile, sendEvent } from '../adapters/events-api'
import { EventToast } from '../EventToast'
import { RejectionModal } from '../RejectionModal'
import { acceptsEvents, eventStatus } from '../rules'
import type { EventCode, ReceivedDocument } from '../types'
import { EVENT_COLUMNS, RELOAD_DELAY_MILLISECONDS, STATUS_TONE } from './consts'
import type { EventsTableProps } from './types'
import { formatThousands } from '../../electronic-documents'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const EventsTable: FC<EventsTableProps> = ({
  page,
  customerNit,
  emptyMessage,
  search,
  onPage,
  onChanged,
}) => {
  useSignals()
  const sending = useSignal(false)
  const outcome = useSignal<{ success: boolean; message: string } | null>(null)
  const rejecting = useSignal<ReceivedDocument | null>(null)

  const submit = async (
    document: ReceivedDocument,
    eventCode: EventCode,
    rejectionId?: string
  ): Promise<void> => {
    setSignal(rejecting, null)
    setSignal(sending, true)
    try {
      const answer = await sendEvent({ document, customerNit, eventCode, rejectionId })
      setSignal(
        outcome,
        answer.success
          ? { success: true, message: answer.message }
          : {
              success: false,
              message: [answer.message || t('events.failed'), answer.detail]
                .filter(Boolean)
                .join(' - '),
            }
      )
      if (answer.success) setTimeout(onChanged, RELOAD_DELAY_MILLISECONDS)
    } catch (error) {
      setSignal(outcome, {
        success: false,
        message: t('events.connectionError', {
          message: serverMessage(error, errorMessage(error)),
        }),
      })
    } finally {
      setSignal(sending, false)
    }
  }

  const download = async (file: string): Promise<void> => {
    try {
      const downloaded = await downloadReceivedFile(customerNit, file)
      saveFile(downloaded.blob, downloaded.filename)
    } catch (error) {
      setSignal(outcome, {
        success: false,
        message: serverMessage(error, t('events.fileNotFound')),
      })
    }
  }

  return (
    <>
      <EventToast outcome={outcome.value} onDismiss={() => setSignal(outcome, null)} />
      {sending.value && (
        <div className={styles.overlay}>
          <div className={styles.overlayBox}>
            <Spinner label={t('events.sending')} size='lg' />
            <div>{t('events.sending')}</div>
          </div>
        </div>
      )}
      {page.documents.length === 0 ? (
        <div className={styles.empty}>{emptyMessage}</div>
      ) : (
        <>
          {search}
          <DataTable label={t('events.tableLabel')} className={styles.frame}>
            <thead>
              <tr>
                <th scope='col'>{t('events.status')}</th>
                <th scope='col'>{t('events.typeDocument')}</th>
                <th scope='col'>{t('events.date')}</th>
                <th scope='col'>{t('events.sellerNit')}</th>
                <th scope='col'>{t('events.name')}</th>
                <th scope='col'>{t('events.prefix')}</th>
                <th scope='col'>{t('events.number')}</th>
                <th scope='col'>{t('events.taxes')}</th>
                <th scope='col'>{t('events.value')}</th>
                <th scope='col'>{t('events.attached')}</th>
                <th scope='col'>PDF</th>
                <th scope='col'>{t('events.acknowledge')}</th>
                <th scope='col'>{t('events.goods')}</th>
                <th scope='col'>{t('events.accept')}</th>
                <th scope='col'>{t('events.reject')}</th>
              </tr>
            </thead>
            <tbody>
              {page.documents.map(document => (
                <tr key={document.id}>
                  <td>
                    <FaCircle
                      className={styles[STATUS_TONE[eventStatus(document)]]}
                      aria-label={t(`events.statusName.${eventStatus(document)}`)}
                    />
                  </td>
                  <td>{document.typeDocumentName}</td>
                  <td>{document.dateIssue}</td>
                  <td>{document.sellerNit}</td>
                  <td>{document.sellerName}</td>
                  <td>{document.prefix}</td>
                  <td>{document.number}</td>
                  <td className={styles.amount}>{formatThousands(document.totalTax)}</td>
                  <td className={styles.amount}>{formatThousands(document.total)}</td>
                  <td>
                    <button
                      type='button'
                      className={styles.download}
                      aria-label={t('events.downloadXml', { number: document.number })}
                      onClick={() => void download(document.xml)}
                    >
                      <FaDownload aria-hidden='true' />
                    </button>
                  </td>
                  <td>
                    <button
                      type='button'
                      className={styles.download}
                      aria-label={t('events.downloadPdf', { number: document.number })}
                      onClick={() => void download(document.pdf)}
                    >
                      <FaDownload aria-hidden='true' />
                    </button>
                  </td>
                  {EVENT_COLUMNS.map(column => (
                    <td key={column.code}>
                      {document[column.done] ? (
                        <FaRss className={styles[column.tone]} aria-label={t('events.done')} />
                      ) : (
                        acceptsEvents(document) && (
                          <button
                            type='button'
                            className={styles.event}
                            title={column.title}
                            aria-label={column.title}
                            onClick={() =>
                              column.code === 2
                                ? setSignal(rejecting, document)
                                : void submit(document, column.code)
                            }
                          >
                            <FaRss aria-hidden='true' />
                          </button>
                        )
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </DataTable>
          <div className={styles.pagination}>
            <Pagination
              currentPage={page.currentPage}
              lastPage={page.lastPage}
              onSelect={onPage}
              label={t('common.pagination')}
              previousLabel={t('common.previous')}
              nextLabel={t('common.next')}
            />
          </div>
        </>
      )}
      {rejecting.value && (
        <RejectionModal
          document={rejecting.value}
          onSubmit={reason => void submit(rejecting.value as ReceivedDocument, 2, reason)}
          onClose={() => setSignal(rejecting, null)}
        />
      )}
    </>
  )
}
