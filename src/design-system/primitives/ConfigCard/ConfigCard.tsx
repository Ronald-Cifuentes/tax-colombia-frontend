import type { FC } from 'react'
import type { ConfigCardProps } from './types'
import styles from './styles.module.scss'

export const ConfigCard: FC<ConfigCardProps> = ({ title, children, className }) => (
  <section className={[styles.card, className].filter(Boolean).join(' ')}>
    <header className={styles.header}>
      <h5 className={styles.title}>{title}</h5>
    </header>
    <div className={styles.body}>{children}</div>
  </section>
)
