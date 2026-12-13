import type { FC, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaBook, FaCopy, FaFileAlt, FaInfoCircle, FaLink, FaPaperPlane } from 'react-icons/fa'
import { ApiError } from '../../api-client'
import { copyText } from '../../browser'
import { Alert, Button, Spinner, TextAreaField, buttonClassName } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { POSTMAN_URL } from '../consts'
import {
  COMMENT_MARKER,
  DOCUMENTED_CREDIT_NOTE_EXAMPLE,
  DOCUMENTED_INVOICE_EXAMPLE,
} from '../examples'
import { absoluteUrl, failureMessage } from '../functions'
import { formatResponse, parseInvoiceJson, stripComments } from '../invoice-json'
import { JsonCode } from '../JsonCode'
import type { InvoiceStepProps } from './types'
import { sendInvoice } from '../../electronic-documents'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const InvoiceStep: FC<InvoiceStepProps> = ({ token, json, onJsonChange, onClose }) => {
  useSignals()
  const response = useSignal<unknown>(null)
  const busy = useSignal(false)
  const invoiceUrl = absoluteUrl('/api/ubl2.1/invoice')
  const creditNoteUrl = absoluteUrl('/api/ubl2.1/credit-note')
  const bearer = token || '{SU_TOKEN}'

  const copy = async (text: string, message: string): Promise<void> => {
    try {
      await copyText(text)
      notify('success', message)
    } catch {
      notify('error', t('common.copyFailed'))
    }
  }

  const send = async (): Promise<void> => {
    const parsed = parseInvoiceJson(json)
    if (!parsed.ok) {
      notify('error', t('registration.invalidJson', { reason: parsed.error }))
      return
    }
    setSignal(busy, true)
    setSignal(response, null)
    try {
      const answer = await sendInvoice(token, parsed.data)
      setSignal(response, answer)
      notify(
        'success',
        (answer as { message?: string } | null)?.message || t('registration.invoiceSent')
      )
    } catch (error) {
      if (error instanceof ApiError) {
        setSignal(response, error.payload)
        notify('error', failureMessage(error, t('registration.invoiceFailed')).message)
      } else {
        notify('error', t('registration.invoiceUnexpected'))
      }
    } finally {
      setSignal(busy, false)
    }
  }

  const syncScroll = (target: HTMLTextAreaElement): void => {
    const highlight = target.previousElementSibling as HTMLElement
    highlight.scrollTop = target.scrollTop
    highlight.scrollLeft = target.scrollLeft
  }

  const postmanLink = (label: string): ReactElement => (
    <a href={POSTMAN_URL} target='_blank' rel='noopener noreferrer' className={styles.underline}>
      {label}
    </a>
  )

  const example = (title: string, url: string, code: string): ReactElement => (
    <details className={styles.example}>
      <summary className={styles.summary}>
        <FaFileAlt aria-hidden='true' /> {title}
      </summary>
      <div className={styles.toolbar}>
        <span className={styles.method}>POST</span>
        <code className={styles.url}>{url}</code>
        <Button
          variant='outline-secondary'
          size='xs'
          onClick={() => void copy(stripComments(code), t('registration.jsonCopied'))}
        >
          <FaCopy aria-hidden='true' /> {t('registration.copyJson')}
        </Button>
      </div>
      <JsonCode code={code} />
    </details>
  )

  return (
    <div>
      <Alert tone='info'>
        <strong>{t('registration.invoiceTitle')}</strong>
        <div className={styles.links}>
          {t('registration.consultThe')}{' '}
          <a
            href='/tools'
            target='_blank'
            rel='noopener noreferrer'
            className={buttonClassName('outline-primary', 'xs')}
          >
            <FaFileAlt aria-hidden='true' /> {t('registration.documentation')}
          </a>{' '}
          {t('registration.andCollection')} {postmanLink('postman')}.
        </div>
      </Alert>
      <section className={styles.request} aria-labelledby='request-details'>
        <h3 id='request-details' className={styles.requestTitle}>
          <FaLink aria-hidden='true' /> {t('registration.requestDetails')}
        </h3>
        <div className={styles.row}>
          <span className={styles.method}>POST</span>
          <code className={styles.url}>{invoiceUrl}</code>
          <Button
            variant='link'
            size='xs'
            onClick={() => void copy(invoiceUrl, t('registration.urlCopied'))}
          >
            <FaCopy aria-hidden='true' /> {t('registration.copy')}
          </Button>
        </div>
        <div className={styles.row}>
          <span className={styles.header}>Authorization:</span>
          <code className={styles.url}>Bearer {bearer}</code>
          <Button
            variant='link'
            size='xs'
            onClick={() => void copy(`Bearer ${bearer}`, t('registration.tokenCopied'))}
          >
            <FaCopy aria-hidden='true' /> {t('registration.copy')}
          </Button>
        </div>
        <div className={styles.row}>
          <span className={styles.header}>Content-Type:</span>
          <code className={styles.url}>application/json</code>
          <span className={styles.header}>Accept:</span>
          <code className={styles.url}>application/json</code>
        </div>
      </section>
      <label htmlFor='invoice-json' className={styles.label}>
        {t('registration.invoiceJson')}
      </label>
      <div className={styles.editor}>
        <JsonCode code={`${json}\n`} className={styles.highlight} />
        <textarea
          id='invoice-json'
          className={styles.input}
          value={json}
          spellCheck={false}
          wrap='off'
          placeholder={t('registration.pasteJson')}
          onChange={event => {
            onJsonChange(event.target.value)
            syncScroll(event.target)
          }}
          onScroll={event => syncScroll(event.currentTarget)}
        />
      </div>
      <div className={styles.send}>
        <Button disabled={busy.value} onClick={() => void send()}>
          {busy.value ? (
            <Spinner label={t('common.saving')} />
          ) : (
            <FaPaperPlane aria-hidden='true' />
          )}{' '}
          {t('registration.sendInvoice')}
        </Button>
      </div>
      {response.value !== null && (
        <TextAreaField
          id='invoice-response'
          label={t('registration.dianResponse')}
          rows={10}
          value={formatResponse(response.value)}
          readOnly
        />
      )}
      {example(t('registration.invoiceExample'), invoiceUrl, DOCUMENTED_INVOICE_EXAMPLE)}
      {example(t('registration.creditNoteExample'), creditNoteUrl, DOCUMENTED_CREDIT_NOTE_EXAMPLE)}
      <p className={styles.note}>
        <FaInfoCircle aria-hidden='true' /> {t('registration.commentsNote')}{' '}
        <code>{COMMENT_MARKER}</code> {t('registration.commentsInfo')}{' '}
        <b>{t('registration.copyJson')}</b> {t('registration.cleanJson')}
      </p>
      <Alert tone='warning'>
        <FaBook aria-hidden='true' /> <b>{t('registration.moreExamples')}</b>{' '}
        {t('registration.moreExamplesText')}{' '}
        <a href='/tools' target='_blank' rel='noopener noreferrer' className={styles.underline}>
          {t('registration.fullDocumentation')}
        </a>{' '}
        {t('registration.andThe')} {postmanLink(t('registration.postmanCollection'))}.
      </Alert>
      <div className={styles.close}>
        <Button variant='success' onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </div>
  )
}
