import type { FC } from 'react'
import { PortalLayout } from '../PortalLayout'
import type { PortalMessageProps } from './types'
import styles from './styles.module.scss'

export const PortalMessage: FC<PortalMessageProps> = ({ brand, title, message, backLabel }) => (
  <PortalLayout brand={brand} title={title}>
    <output className={styles.message}>{message}</output>
    <div className={styles.back}>
      <button type='button' className={styles.button} onClick={() => globalThis.history.back()}>
        {backLabel}
      </button>
    </div>
  </PortalLayout>
)
