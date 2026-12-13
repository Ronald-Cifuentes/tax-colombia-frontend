import type { FC } from 'react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCheck, FaExclamation, FaInfo, FaTimes } from 'react-icons/fa'
import { dismiss, notices } from '../signals/notices'
import type { NotificationStackProps } from './types'
import styles from './styles.module.scss'

export const NotificationStack: FC<NotificationStackProps> = ({ closeLabel }) => {
  useSignals()
  const icons = { success: FaCheck, error: FaTimes, warning: FaExclamation, info: FaInfo }

  return (
    <div className={styles.stack}>
      {notices.value.map(notice => {
        const Icon = icons[notice.tone]
        return (
          <output
            key={notice.id}
            role={notice.tone === 'error' ? 'alert' : undefined}
            className={[styles.notice, styles[notice.tone]].join(' ')}
          >
            <span className={styles.icon} aria-hidden='true'>
              <Icon />
            </span>
            <span className={styles.text}>{notice.text}</span>
            <button
              type='button'
              className={styles.close}
              aria-label={closeLabel}
              onClick={() => dismiss(notice.id)}
            >
              <FaTimes aria-hidden='true' />
            </button>
          </output>
        )
      })}
    </div>
  )
}
