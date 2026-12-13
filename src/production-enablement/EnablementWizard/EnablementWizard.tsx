import type { FC, ReactElement } from 'react'
import { useLocation } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCheckCircle, FaInfoCircle } from 'react-icons/fa'
import { TbDeviceFloppy, TbSettings } from 'react-icons/tb'
import { useRemoteData } from '../../api-client'
import { fetchCatalogs } from '../../catalogs'
import { Alert, Button, ConfigCard, Stepper } from '../../design-system'
import { translate as t } from '../texts'
import { ResolutionForm, fetchResolutions } from '../../resolutions'
import { EnvironmentSwitch } from '../EnvironmentSwitch'
import { NumberingRanges } from '../NumberingRanges'
import { SoftwareForm } from '../SoftwareForm'
import { TestSetProcess } from '../TestSetProcess'
import { DEFAULT_TYPE_DOCUMENT, HABILITATION_PREFILL, SALES_INVOICE_TYPE, STEPS } from './consts'
import type { EnablementWizardProps, Flash } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const EnablementWizard: FC<EnablementWizardProps> = ({
  company,
  scope,
  onCompanyChanged,
}) => {
  useSignals()
  const [, navigate] = useLocation()
  const nit = company.identificationNumber
  const step = useSignal(0)
  const flash = useSignal<Flash | null>(null)
  const busy = useSignal(false)
  const formKey = useSignal(0)
  const catalogs = useRemoteData('type-documents', () => fetchCatalogs(['type_documents']))
  const existing = useRemoteData(`habilitation-${nit}-${scope}`, () =>
    fetchResolutions(nit, SALES_INVOICE_TYPE)
  )
  const steps = STEPS[scope]
  const last = steps.length - 1
  const typeDocuments =
    catalogs.state.value.status === 'ready' ? catalogs.state.value.data.type_documents : []
  const habilitation =
    scope === 'invoice' && existing.state.value.status === 'ready'
      ? existing.state.value.data.resolutions[0]
      : undefined

  const succeed = (message: string): void => {
    setSignal(flash, { tone: 'success', messages: [message] })
    onCompanyChanged()
  }
  const fail = (messages: readonly string[]): void => {
    setSignal(flash, { tone: 'danger', messages })
  }
  const resolutionSaved = (): void => {
    if (scope === 'invoice') existing.reload()
    else {
      setSignal(formKey, formKey.value + 1)
      setSignal(flash, { tone: 'success', messages: [t('resolutions.saved')] })
    }
  }

  const next = (): void => {
    if (step.value < last) setSignal(step, step.value + 1)
    else
      navigate(
        scope === 'invoice'
          ? `/companies/${nit}/production`
          : `/companies/${nit}/production/tabs/support`
      )
  }

  const habilitationStep = (): ReactElement =>
    habilitation ? (
      <Alert tone='success'>
        <FaCheckCircle aria-hidden='true' /> <strong>{t('enablement.habilitationReady')}</strong>{' '}
        {t('enablement.habilitationReadyDetail', {
          prefix: habilitation.prefix,
          number: habilitation.resolution ?? '',
        })}{' '}
        <strong>{t('common.next')}</strong>.
      </Alert>
    ) : (
      <>
        {scope === 'invoice' && (
          <Alert tone='info'>
            <FaInfoCircle aria-hidden='true' /> {t('enablement.habilitationDefaults')}
          </Alert>
        )}
        <ResolutionForm
          key={formKey.value}
          formId={`${scope}-habilitation-resolution`}
          nit={nit}
          mode='create'
          typeDocuments={typeDocuments}
          busy={busy}
          onSaved={resolutionSaved}
          prefill={scope === 'invoice' ? HABILITATION_PREFILL : {}}
          defaultTypeDocumentId={DEFAULT_TYPE_DOCUMENT[scope]}
        >
          <div className={styles.saveRow}>
            <Button type='submit' disabled={busy.value}>
              <TbDeviceFloppy size={18} aria-hidden='true' /> {t('common.save')}
            </Button>
          </div>
        </ResolutionForm>
      </>
    )

  const stepContent = (): ReactElement => (
    <>
      {step.value === 0 && (
        <SoftwareForm company={company} scope={scope} onSaved={succeed} onFailed={fail} />
      )}
      {step.value === 1 && habilitationStep()}
      {step.value === 2 &&
        (scope === 'invoice' ? (
          <TestSetProcess nit={nit} />
        ) : (
          <EnvironmentSwitch
            nit={nit}
            scope='support'
            status={company.environments.support}
            onChanged={succeed}
            onFailed={message => fail([message])}
          />
        ))}
      {step.value === 3 && <NumberingRanges nit={nit} scope={scope} />}
    </>
  )

  const flashAlert = (): ReactElement | null =>
    flash.value && (
      <Alert
        tone={flash.value.tone}
        onDismiss={() => setSignal(flash, null)}
        dismissLabel={t('common.close')}
      >
        {flash.value.messages.length === 1 ? (
          flash.value.messages[0]
        ) : (
          <ul className={styles.errors}>
            {flash.value.messages.map(message => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
      </Alert>
    )

  return (
    <div className={styles.wizard}>
      {flashAlert()}
      <ConfigCard
        title={
          <>
            <TbSettings size={20} aria-hidden='true' /> {t('enablement.processTitle')}
          </>
        }
      >
        <Stepper steps={steps} current={step.value} label={t('enablement.processTitle')} />
        {stepContent()}
        <div className={styles.navigation}>
          <div>
            {step.value > 0 && (
              <Button variant='secondary' onClick={() => setSignal(step, step.value - 1)}>
                {t('common.back')}
              </Button>
            )}
          </div>
          <Button onClick={next}>
            {step.value === last ? t('enablement.finish') : t('common.next')}
          </Button>
        </div>
      </ConfigCard>
    </div>
  )
}
