import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

interface FieldDecoration {
  id: string
  label: ReactNode
  error?: string
  help?: ReactNode
  className?: string
}

export interface FieldFrameProps extends FieldDecoration {
  children: ReactNode
}

export type TextFieldProps = FieldDecoration &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>

export interface SelectOption {
  value: string | number
  label: string
}

export type SelectFieldProps = FieldDecoration &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> & {
    options: readonly SelectOption[]
    placeholder?: string
  }

export type TextAreaFieldProps = FieldDecoration &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>
