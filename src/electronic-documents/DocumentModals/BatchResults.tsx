import type { FC } from 'react'
import { FaCheckCircle, FaListAlt, FaTimesCircle } from 'react-icons/fa'
import { Alert } from '../../design-system'
import { translate as t } from '../texts'
import type { BatchResultsProps } from './types'
import styles from './styles.module.scss'

export const BatchResults: FC<BatchResultsProps> = ({
  kind,
  finished,
  prepared,
  outcomes,
  failures,
}) => {
  const title = kind === 'sales' ? 'documents.batchInvoice' : 'documents.batchHealthInvoice'
  return (
    <section className={styles.results}>
      <header className={styles.resultsHeader}>
        <FaListAlt aria-hidden='true' /> {t('documents.batchResults')}
      </header>
      <div className={styles.resultsBody}>
        {finished && (
          <Alert tone='info'>
            <FaCheckCircle aria-hidden='true' /> <strong>{t('documents.batchCompleted')}</strong>{' '}
            {t(kind === 'sales' ? 'documents.batchCount' : 'documents.batchHealthCount', {
              count: outcomes.length + failures.length,
            })}
            <br />
            <small>{t('documents.batchFinishHint')}</small>
          </Alert>
        )}
        {!finished && prepared}
        {outcomes.map(outcome => (
          <Alert key={outcome.number} tone={outcome.accepted ? 'success' : 'danger'}>
            <h6 className={styles.outcomeTitle}>
              {outcome.accepted ? (
                <FaCheckCircle aria-hidden='true' />
              ) : (
                <FaTimesCircle aria-hidden='true' />
              )}{' '}
              {t(title, { number: outcome.number })}
            </h6>
            {outcome.accepted ? (
              <div>
                <strong>{t('documents.batchAccepted')}</strong>
                <br />
                {outcome.message}
              </div>
            ) : (
              <div>
                <strong>{t('documents.batchRejected')}</strong>
                {outcome.details.map(detail => (
                  <span key={detail}>
                    <br />
                    {detail}
                  </span>
                ))}
                <details>
                  <summary>{t('documents.batchPayload')}</summary>
                  <pre className={styles.payload}>{outcome.payload}</pre>
                </details>
              </div>
            )}
          </Alert>
        ))}
        {failures.map(failure => (
          <Alert key={failure} tone='danger'>
            {failure}
          </Alert>
        ))}
      </div>
    </section>
  )
}
