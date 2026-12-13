import type { FC } from 'react'
import { TbCircleCheck, TbAlertTriangle } from 'react-icons/tb'
import { serverMessage } from '../../api-client'
import { isProduction } from '../../companies'
import { controlClassName } from '../../design-system'
import { translate as t } from '../texts'
import { changeEnvironment } from '../adapters/enablement-api'
import type { EnvironmentSwitchProps } from './types'
import styles from './styles.module.scss'

export const EnvironmentSwitch: FC<EnvironmentSwitchProps> = ({
  nit,
  scope,
  status,
  onChanged,
  onFailed,
}) => {
  const change = async (environmentId: string): Promise<void> => {
    try {
      const outcome = await changeEnvironment(nit, scope, environmentId)
      onChanged(outcome.message ?? t('enablement.environmentChanged'))
    } catch (error) {
      onFailed(serverMessage(error, t('common.unexpectedError')))
    }
  }

  return (
    <div>
      <label htmlFor={`${scope}-environment`} className={styles.label}>
        <strong>{t('enablement.environmentState')}</strong>
      </label>
      <select
        id={`${scope}-environment`}
        className={controlClassName()}
        value={String(status.environmentId)}
        onChange={event => void change(event.target.value)}
      >
        <option value='2'>{t('common.habilitation')}</option>
        <option value='1'>{t('common.production')}</option>
      </select>
      <div className={styles.badgeRow}>
        {isProduction(status) ? (
          <span className={[styles.badge, styles.production].join(' ')}>
            <TbCircleCheck aria-hidden='true' /> {t('common.production')}
          </span>
        ) : (
          <span className={[styles.badge, styles.habilitation].join(' ')}>
            <TbAlertTriangle aria-hidden='true' /> {t('common.habilitation')}
          </span>
        )}
      </div>
    </div>
  )
}
