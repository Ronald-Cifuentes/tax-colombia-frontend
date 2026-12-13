import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaInfoCircle } from 'react-icons/fa'
import { TbCalendarEvent } from 'react-icons/tb'
import { Alert, ConfigCard } from '../../design-system'
import { translate as t } from '../texts'
import { setSignal } from '../../local-state'
import { EnvironmentSwitch } from '../EnvironmentSwitch'
import type { EventEnablementProps } from './types'
import styles from './styles.module.scss'

export const EventEnablement: FC<EventEnablementProps> = ({ company, onCompanyChanged }) => {
  useSignals()
  const flash = useSignal<{ tone: 'success' | 'danger'; text: string } | null>(null)

  return (
    <div className={styles.panel}>
      {flash.value && (
        <Alert
          tone={flash.value.tone}
          onDismiss={() => setSignal(flash, null)}
          dismissLabel={t('common.close')}
        >
          {flash.value.text}
        </Alert>
      )}
      <ConfigCard
        title={
          <>
            <TbCalendarEvent size={20} aria-hidden='true' /> {t('enablement.eventTitle')}
          </>
        }
      >
        <div className={styles.columns}>
          <Alert tone='info'>
            <FaInfoCircle aria-hidden='true' /> <strong>{t('enablement.information')}</strong>{' '}
            {t('enablement.eventInfo')}
          </Alert>
          <EnvironmentSwitch
            nit={company.identificationNumber}
            scope='event'
            status={company.environments.event}
            onChanged={message => {
              setSignal(flash, { tone: 'success', text: message })
              onCompanyChanged()
            }}
            onFailed={message => setSignal(flash, { tone: 'danger', text: message })}
          />
        </div>
      </ConfigCard>
    </div>
  )
}
