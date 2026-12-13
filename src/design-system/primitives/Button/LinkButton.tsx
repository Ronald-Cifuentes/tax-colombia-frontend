import type { FC } from 'react'
import { buttonClassName } from './functions'
import type { LinkButtonProps } from './types'

export const LinkButton: FC<LinkButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => (
  <a className={buttonClassName(variant, size, className)} {...props}>
    {children}
  </a>
)
