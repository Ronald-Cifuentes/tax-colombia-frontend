import type { FC } from 'react'
import { TbX } from 'react-icons/tb'
import type { AlertProps } from './types'
import styles from './styles.module.scss'

export const Alert: FC<AlertProps> = ({ tone, children, onDismiss, dismissLabel, className }) => (
  <div
    role={tone === 'danger' ? 'alert' : undefined}
    aria-live={tone === 'danger' ? undefined : 'polite'}
    className={[styles.alert, styles[tone], className].filter(Boolean).join(' ')}
  >
    {children}
    {onDismiss && (
      <button
        type='button'
        className={styles.dismiss}
        aria-label={dismissLabel}
        onClick={onDismiss}
      >
        <TbX aria-hidden='true' />
      </button>
    )}
  </div>
)
