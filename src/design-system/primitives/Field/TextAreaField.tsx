import type { FC } from 'react'
import { FieldFrame } from './FieldFrame'
import { controlClassName, describedBy } from './functions'
import type { TextAreaFieldProps } from './types'
import styles from './styles.module.scss'

export const TextAreaField: FC<TextAreaFieldProps> = ({
  id,
  label,
  error,
  help,
  className,
  ...props
}) => (
  <FieldFrame id={id} label={label} error={error} help={help} className={className}>
    <textarea
      id={id}
      className={[controlClassName(error), styles.multiline].join(' ')}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy(id, error, help)}
      {...props}
    />
  </FieldFrame>
)
