import type { FC } from 'react'
import type { FieldFrameProps } from './types'
import styles from './styles.module.scss'

export const FieldFrame: FC<FieldFrameProps> = ({
  id,
  label,
  error,
  help,
  className,
  children,
}) => (
  <div className={[styles.field, className].filter(Boolean).join(' ')}>
    <label htmlFor={id} className={styles.label}>
      {label}
    </label>
    {children}
    {error && (
      <div id={`${id}-error`} className={styles.feedback}>
        {error}
      </div>
    )}
    {help && (
      <small id={`${id}-help`} className={styles.help}>
        {help}
      </small>
    )}
  </div>
)
