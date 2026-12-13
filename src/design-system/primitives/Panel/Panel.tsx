import type { FC } from 'react'
import type { PanelProps } from './types'
import styles from './styles.module.scss'

export const Panel: FC<PanelProps> = ({ className, children, ...props }) => (
  <div className={[styles.panel, className].filter(Boolean).join(' ')} {...props}>
    {children}
  </div>
)
