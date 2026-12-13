import type { FC } from 'react'
import { FieldFrame } from './FieldFrame'
import { controlClassName, describedBy } from './functions'
import type { SelectFieldProps } from './types'

export const SelectField: FC<SelectFieldProps> = ({
  id,
  label,
  error,
  help,
  className,
  options,
  placeholder,
  ...props
}) => (
  <FieldFrame id={id} label={label} error={error} help={help} className={className}>
    <select
      id={id}
      className={controlClassName(error)}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy(id, error, help)}
      {...props}
    >
      {placeholder !== undefined && <option value=''>{placeholder}</option>}
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </FieldFrame>
)
