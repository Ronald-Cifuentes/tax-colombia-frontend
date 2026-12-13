import type { FC } from 'react'
import { describedBy } from '../Field'
import type { FileFieldProps } from './types'
import styles from './styles.module.scss'

export const FileField: FC<FileFieldProps> = ({
  id,
  label,
  placeholder,
  buttonLabel,
  fileName,
  accept,
  help,
  onSelect,
}) => (
  <div className={styles.field}>
    <label htmlFor={id} className={styles.caption}>
      {label}
    </label>
    <div className={styles.picker}>
      <input
        id={id}
        type='file'
        accept={accept}
        className={styles.input}
        aria-describedby={describedBy(id, undefined, help)}
        onChange={event => onSelect(event.target.files?.[0] ?? null, event.target)}
      />
      <span className={styles.display} aria-hidden='true' data-button={buttonLabel}>
        {fileName ?? placeholder}
      </span>
    </div>
    {help && (
      <small id={`${id}-help`} className={styles.help}>
        {help}
      </small>
    )}
  </div>
)
