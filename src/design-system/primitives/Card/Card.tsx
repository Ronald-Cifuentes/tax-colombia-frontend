import type { FC } from 'react'
import type { CardProps } from './types'
import styles from './styles.module.scss'

export const Card: FC<CardProps> = ({ className, children, ...props }) => (
  <div className={[styles.card, className].filter(Boolean).join(' ')} {...props}>
    {children}
  </div>
)
