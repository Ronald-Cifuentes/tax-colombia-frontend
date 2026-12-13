import type { FC } from 'react'
import { Panel } from '../Panel'
import type { TitledPanelProps } from './types'
import styles from './styles.module.scss'

export const TitledPanel: FC<TitledPanelProps> = ({ title, children }) => (
  <section className={styles.titled}>
    <header className={styles.header}>{title}</header>
    <Panel>{children}</Panel>
  </section>
)
