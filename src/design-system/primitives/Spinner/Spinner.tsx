import type { FC } from 'react'
import type { SpinnerProps } from './types'
import styles from './styles.module.scss'

export const Spinner: FC<SpinnerProps> = ({ label, size = 'sm' }) => (
  <output className={[styles.spinner, styles[size]].join(' ')}>
    <span className={styles.label}>{label}</span>
  </output>
)
