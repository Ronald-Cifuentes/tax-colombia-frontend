import type { FC } from 'react'
import { FaExclamationTriangle } from 'react-icons/fa'
import { translate as t } from '../texts'
import { hasEnvironmentMismatch, isProduction, softwareTargetsProduction } from '../environment'
import type { EnvironmentBadgeProps } from './types'
import styles from './styles.module.scss'

export const EnvironmentBadge: FC<EnvironmentBadgeProps> = ({ status, label }) => {
  const production = isProduction(status)
  const environment = production ? t('common.production') : t('common.habilitation')
  const target = softwareTargetsProduction(status)
    ? t('common.production')
    : t('common.habilitation')

  return (
    <>
      <span
        className={[styles.badge, production ? styles.production : styles.habilitation].join(' ')}
      >
        {`${label ?? t('companies.environment')}: ${environment}`}
      </span>
      {hasEnvironmentMismatch(status) && (
        <span
          className={[styles.badge, styles.mismatch].join(' ')}
          title={t('companies.mismatchTitle', {
            environment,
            target,
            url: String(status.softwareUrl),
          })}
        >
          <FaExclamationTriangle aria-hidden='true' /> {t('companies.sendsTo', { target })}
        </span>
      )}
    </>
  )
}
