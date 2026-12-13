import type { FC } from 'react'
import { FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa'
import { Alert } from '../../design-system'
import { translate as t } from '../texts'
import type { EventToastProps } from './types'
import styles from './styles.module.scss'

export const EventToast: FC<EventToastProps> = ({ outcome, onDismiss }) =>
  outcome && (
    <div className={styles.toast}>
      <Alert
        tone={outcome.success ? 'success' : 'danger'}
        onDismiss={onDismiss}
        dismissLabel={t('common.close')}
        className={styles.alert}
      >
        <strong>
          {outcome.success ? (
            <FaCheckCircle aria-hidden='true' />
          ) : (
            <FaExclamationTriangle aria-hidden='true' />
          )}{' '}
          {outcome.success ? t('events.success') : t('events.warning')}
        </strong>
        <div className={styles.message}>{outcome.message}</div>
      </Alert>
    </div>
  )
