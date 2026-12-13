import type { FC } from 'react'
import type { BadgeProps } from './types'
import styles from './styles.module.scss'

export const Badge: FC<BadgeProps> = ({ tone, children, title, className }) => (
  <span className={[styles.badge, styles[tone], className].filter(Boolean).join(' ')} title={title}>
    {children}
  </span>
)
