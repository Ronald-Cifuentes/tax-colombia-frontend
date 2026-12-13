import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'outline-primary'
  | 'outline-secondary'
  | 'link'
  | 'plain'

export type ButtonSize = 'md' | 'sm' | 'xs'

interface ButtonAppearance {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

export type ButtonProps = ButtonAppearance &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

export type LinkButtonProps = ButtonAppearance &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { href: string }
