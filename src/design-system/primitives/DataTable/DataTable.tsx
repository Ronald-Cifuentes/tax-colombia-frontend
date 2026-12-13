import type { FC } from 'react'
import type { DataTableProps } from './types'
import styles from './styles.module.scss'

export const DataTable: FC<DataTableProps> = ({ children, size = 'md', label, className }) => (
  <div className={[styles.frame, className].filter(Boolean).join(' ')}>
    <table className={[styles.table, styles[size]].join(' ')} aria-label={label}>
      {children}
    </table>
  </div>
)
