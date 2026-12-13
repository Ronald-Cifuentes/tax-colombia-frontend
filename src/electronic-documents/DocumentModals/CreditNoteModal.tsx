import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaFileInvoice,
  FaInfoCircle,
  FaTimes,
  FaTimesCircle,
} from 'react-icons/fa'
import { Alert, Button, Modal, Spinner } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import type { Resolution } from '../../resolutions'
import { nextConsecutive, sendCreditNote } from '../adapters/documents-api'
import { CREDIT_NOTE_TYPE_DOCUMENT_ID, buildCreditNote } from '../credit-note'
import { dianErrors, sendBillResult } from '../dian-response'
import type { CreditNoteModalProps, CreditNoteStage } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CreditNoteModal: FC<CreditNoteModalProps> = ({
  company,
  document,
  resolutions,
  onClose,
  onChanged,
}) => {
  useSignals()
  const stage = useSignal<CreditNoteStage>({ step: 'choose' })
  const current = stage.value

  const process = async (resolution: Resolution): Promise<void> => {
    setSignal(stage, { step: 'processing', prefix: resolution.prefix })
    try {
      const { number } = await nextConsecutive(
        company.apiToken,
        CREDIT_NOTE_TYPE_DOCUMENT_ID,
        resolution.prefix
      )
      const payload = buildCreditNote(
        document,
        { prefix: resolution.prefix, resolutionNumber: resolution.resolution ?? '', number },
        new Date()
      )
      const result = (
        (await sendCreditNote(company.apiToken, payload)) as { ResponseDian?: unknown }
      ).ResponseDian
      if (sendBillResult(result)?.StatusCode === '00') {
        setSignal(stage, { step: 'done' })
        notify('success', t('documents.creditNoteCreated'))
      } else {
        const message = dianErrors(result)[0] ?? t('documents.unknownError')
        setSignal(stage, { step: 'rejected', message })
        notify('error', t('documents.creditNoteRejectedNotice', { message }))
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setSignal(stage, { step: 'failed', message })
      notify('error', t('documents.creditNoteFailedNotice', { message }))
    }
  }

  const finish = (): void => {
    onClose()
    if (current.step === 'done') onChanged()
  }

  const titles = {
    choose: t('documents.creditNoteChoose'),
    processing: t('documents.creditNoteProcessing'),
    done: t('documents.creditNoteDone'),
    rejected: t('documents.creditNoteRejected'),
    failed: t('documents.creditNoteConnection'),
  }

  return (
    <Modal
      isOpen
      title={
        <>
          {current.step === 'processing' ? (
            <Spinner label={titles.processing} />
          ) : (
            <FaFileInvoice aria-hidden='true' />
          )}{' '}
          {titles[current.step]}
        </>
      }
      onClose={finish}
      closeLabel={t('common.close')}
      size='lg'
      footer={
        <Button variant='secondary' onClick={finish} disabled={current.step === 'processing'}>
          <FaTimes aria-hidden='true' />{' '}
          {current.step === 'choose' ? t('common.cancel') : t('common.close')}
        </Button>
      }
    >
      {current.step === 'choose' && (
        <>
          <Alert tone='info'>
            <FaInfoCircle aria-hidden='true' /> {t('documents.creditNoteHint')}
          </Alert>
          <div className={styles.list}>
            {resolutions.map(resolution => (
              <button
                key={resolution.id}
                type='button'
                className={styles.listItem}
                onClick={() => void process(resolution)}
              >
                <span className={styles.listTitle}>
                  <strong>{resolution.prefix}</strong>
                  <small>{resolution.typeDocumentName || t('documents.creditNoteType')}</small>
                </span>
                <span>
                  <strong>{t('documents.resolutionLabel')}</strong>{' '}
                  {resolution.resolution ?? (
                    <span className={styles.danger}>{t('documents.noResolutionNumber')}</span>
                  )}
                </span>
                <small>
                  <strong>{t('documents.rangeLabel')}</strong>{' '}
                  {`${resolution.from ?? ''} - ${resolution.to ?? ''}`}
                  {resolution.dateFrom && resolution.dateTo && (
                    <>
                      {' | '}
                      <strong>{t('documents.validityLabel')}</strong>{' '}
                      {`${resolution.dateFrom} - ${resolution.dateTo}`}
                    </>
                  )}
                </small>
              </button>
            ))}
          </div>
        </>
      )}
      {current.step === 'processing' && (
        <Alert tone='info'>{t('documents.creditNoteSending', { prefix: current.prefix })}</Alert>
      )}
      {current.step === 'done' && (
        <>
          <Alert tone='success'>
            <FaCheckCircle aria-hidden='true' />{' '}
            <strong>{t('documents.creditNoteCreatedTitle')}</strong>
          </Alert>
          <p>{t('documents.creditNoteSent')}</p>
        </>
      )}
      {(current.step === 'rejected' || current.step === 'failed') && (
        <>
          <Alert tone='danger'>
            {current.step === 'rejected' ? (
              <FaTimesCircle aria-hidden='true' />
            ) : (
              <FaExclamationTriangle aria-hidden='true' />
            )}{' '}
            <strong>
              {current.step === 'rejected'
                ? t('documents.creditNoteErrorTitle')
                : t('documents.creditNoteProcessErrorTitle')}
            </strong>
          </Alert>
          <p>
            <strong>{t('documents.errorMessageLabel')}</strong>
          </p>
          <div className={styles.errorBox}>
            <small>{current.message}</small>
          </div>
        </>
      )}
    </Modal>
  )
}
