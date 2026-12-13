import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCheck, FaCogs, FaDownload, FaTimes, FaUpload } from 'react-icons/fa'
import { Button, LinkButton, Modal, TabPanel, Tabs } from '../../design-system'
import { translate as t } from '../texts'
import { healthInvoices, salesInvoices } from '../batch/invoices'
import { sendBatchInvoice, type BatchOutcome } from '../batch/send'
import { readSheetRows } from '../batch/sheet'
import { BatchResults } from './BatchResults'
import { BATCH_TABS, SALES_TEMPLATE, HEALTH_TEMPLATE } from './consts'
import type { BatchKind, BulkUploadModalProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const BulkUploadModal: FC<BulkUploadModalProps> = ({ company, onClose, onChanged }) => {
  useSignals()
  const kind = useSignal<BatchKind>('sales')
  const invoices = useSignal<Record<BatchKind, Record<string, unknown>[]>>({
    sales: [],
    health: [],
  })
  const prepared = useSignal<Record<BatchKind, string>>({ sales: '', health: '' })
  const outcomes = useSignal<BatchOutcome[]>([])
  const failures = useSignal<string[]>([])
  const progress = useSignal<number | null>(null)
  const finished = useSignal(false)

  const choose = async (batch: BatchKind, file: File | undefined): Promise<void> => {
    if (!file) return
    try {
      const rows = await readSheetRows(file, batch === 'sales')
      if (rows.length === 0) {
        globalThis.alert(t('documents.batchEmpty'))
        return
      }
      const built =
        batch === 'sales' ? salesInvoices(rows, new Date()) : healthInvoices(rows, new Date())
      setSignal(invoices, { ...invoices.value, [batch]: built })
      setSignal(prepared, {
        ...prepared.value,
        [batch]: t(
          batch === 'sales' ? 'documents.batchPrepared' : 'documents.batchHealthPrepared',
          { count: built.length }
        ),
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setSignal(prepared, {
        ...prepared.value,
        [batch]: t('documents.batchReadError', { message }),
      })
      globalThis.alert(t('documents.batchExcelError', { message }))
    }
  }

  const process = async (): Promise<void> => {
    const pending = invoices.value[kind.value]
    if (pending.length === 0) {
      globalThis.alert(
        t(kind.value === 'sales' ? 'documents.batchNothing' : 'documents.batchHealthNothing')
      )
      return
    }
    let done = 0
    setSignal(progress, 0)
    await Promise.all(
      pending.map(async invoice => {
        try {
          const outcome = await sendBatchInvoice(company.apiToken, invoice)
          setSignal(outcomes, [...outcomes.value, outcome])
        } catch (error) {
          setSignal(failures, [
            ...failures.value,
            t('documents.batchInvoiceFailed', {
              number: String(invoice.number),
              message: (error as Error).message,
            }),
          ])
        }
        done += 1
        setSignal(progress, (done / pending.length) * 100)
      })
    )
    setSignal(progress, null)
    setSignal(finished, true)
  }

  const finish = (): void => {
    onClose()
    if (finished.value) onChanged()
  }

  return (
    <Modal
      isOpen
      title={
        <>
          <FaUpload aria-hidden='true' /> {t('documents.batchTitle')}
        </>
      }
      onClose={finish}
      closeLabel={t('common.close')}
      size='lg'
      footer={
        <>
          <Button variant='secondary' onClick={finish}>
            <FaTimes aria-hidden='true' /> {t('common.close')}
          </Button>
          {finished.value ? (
            <Button variant='success' onClick={finish}>
              <FaCheck aria-hidden='true' /> {t('documents.batchFinish')}
            </Button>
          ) : (
            <Button onClick={() => void process()} disabled={progress.value !== null}>
              <FaCogs aria-hidden='true' /> {t('documents.batchProcess')}
            </Button>
          )}
        </>
      }
    >
      <Tabs
        items={BATCH_TABS}
        activeId={kind.value}
        onSelect={id => setSignal(kind, id as BatchKind)}
        label={t('documents.batchTitle')}
        idPrefix='batch'
        variant='line'
      />
      <TabPanel idPrefix='batch' tabId={kind.value} className={styles.batchPanel}>
        <div className={styles.batchHeading}>
          <h6>
            {t(
              kind.value === 'sales'
                ? 'documents.batchSalesTemplate'
                : 'documents.batchHealthTemplate'
            )}
          </h6>
          <LinkButton
            size='sm'
            variant='outline-primary'
            href={kind.value === 'sales' ? SALES_TEMPLATE : HEALTH_TEMPLATE}
          >
            <FaDownload aria-hidden='true' />{' '}
            {t(
              kind.value === 'sales' ? 'documents.batchDownload' : 'documents.batchHealthDownload'
            )}
          </LinkButton>
        </div>
        <label htmlFor={`excel-${kind.value}`} className={styles.fileLabel}>
          <FaUpload aria-hidden='true' /> {t('documents.batchFile')}
        </label>
        <input
          key={kind.value}
          id={`excel-${kind.value}`}
          type='file'
          accept='.xls,.xlsx'
          className={styles.file}
          onChange={event => void choose(kind.value, event.target.files?.[0])}
        />
        {progress.value !== null && (
          <div className={styles.progress}>
            <progress className={styles.progressTrack} max={100} value={progress.value} />
            <span
              className={styles.progressLabel}
              style={{ width: `${progress.value}%` }}
              aria-hidden='true'
            >
              {`${progress.value.toFixed(2)}%`}
            </span>
          </div>
        )}
        <BatchResults
          kind={kind.value}
          finished={finished.value}
          prepared={prepared.value[kind.value]}
          outcomes={outcomes.value}
          failures={failures.value}
        />
      </TabPanel>
    </Modal>
  )
}
