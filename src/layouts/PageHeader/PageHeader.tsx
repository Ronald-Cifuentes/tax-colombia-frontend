import type { FC } from 'react'
import type { PageHeaderProps } from './types'
import styles from './styles.module.scss'

export const PageHeader: FC<PageHeaderProps> = ({ title, subtitle, actions, className }) => (
  <header className={[styles.pageHeader, className].filter(Boolean).join(' ')}>
    <div className={styles.heading}>
      <h2 className={styles.title}>{title}</h2>
      {subtitle && (
        <>
          <br />
          {subtitle}
        </>
      )}
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </header>
)
