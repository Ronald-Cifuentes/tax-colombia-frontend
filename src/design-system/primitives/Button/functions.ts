import type { ButtonSize, ButtonVariant } from './types'
import styles from './styles.module.scss'

export function buttonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string
): string {
  return [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ')
}
