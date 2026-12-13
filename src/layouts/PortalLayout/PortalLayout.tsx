import type { FC } from 'react'
import type { PortalLayoutProps } from './types'
import styles from './styles.module.scss'

export const PortalLayout: FC<PortalLayoutProps> = ({ brand, title, children }) => (
  <div className={styles.app}>
    <header className={styles.navbar}>
      <div className={styles.container}>
        <a className={styles.brand} href='/'>
          {brand}
        </a>
      </div>
    </header>
    <main className={styles.container}>
      <section className={styles.panel}>
        <h1 className={styles.heading}>{title}</h1>
        <div className={styles.body}>{children}</div>
      </section>
    </main>
  </div>
)
