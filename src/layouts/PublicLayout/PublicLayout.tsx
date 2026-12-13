import type { FC } from 'react'
import type { PublicLayoutProps } from './types'
import styles from './styles.module.scss'

export const PublicLayout: FC<PublicLayoutProps> = ({ brand, children }) => (
  <div className={styles.page}>
    <header className={styles.header}>
      <div className={styles.container}>
        <span className={styles.brand}>{brand}</span>
      </div>
    </header>
    <main className={styles.content}>{children}</main>
  </div>
)
