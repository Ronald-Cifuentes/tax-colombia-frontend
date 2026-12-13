import type { FC } from 'react'
import { buttonClassName } from './functions'
import type { ButtonProps } from './types'

export const Button: FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}) => (
  <button type={type} className={buttonClassName(variant, size, className)} {...props}>
    {children}
  </button>
)
