import type { FC } from 'react'
import { FieldFrame } from './FieldFrame'
import { controlClassName, describedBy } from './functions'
import type { TextFieldProps } from './types'

export const TextField: FC<TextFieldProps> = ({ id, label, error, help, className, ...props }) => (
  <FieldFrame id={id} label={label} error={error} help={help} className={className}>
    <input
      id={id}
      className={controlClassName(error)}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy(id, error, help)}
      {...props}
    />
  </FieldFrame>
)
