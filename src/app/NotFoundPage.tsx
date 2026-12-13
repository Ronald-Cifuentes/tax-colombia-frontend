import type { FC } from 'react'
import { translate as t } from './texts'
import styles from './styles.module.scss'

export const NotFoundPage: FC = () => (
  <div className={styles.notFound}>
    <span className={styles.code}>404</span>
    <span className={styles.message}>{t('common.notFound')}</span>
  </div>
)
