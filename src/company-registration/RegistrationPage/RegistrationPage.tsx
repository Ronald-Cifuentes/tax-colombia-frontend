import { useEffect, type FC } from 'react'
import { useLocation } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { useSession } from '../../authentication'
import { Alert, Panel, Stepper } from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { notify } from '../../notifications'
import { findInvoiceResolution } from '../adapters/registration-api'
import { CertificateStep } from '../CertificateStep'
import { CompanyStep } from '../CompanyStep'
import { defaultInvoiceJson } from '../examples'
import { withResolution } from '../invoice-json'
import { InvoiceStep } from '../InvoiceStep'
import { ResolutionStep } from '../ResolutionStep'
import { SoftwareStep } from '../SoftwareStep'
import type { ExistingResolution, WizardSession } from '../types'
import { FINISH_REDIRECT_MILLISECONDS, FINISHED_STEP, STEP_ICONS, STEP_TITLES } from './consts'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const RegistrationPage: FC = () => {
  useSignals()
  const session = useSession()
  const [, navigate] = useLocation()
  const step = useSignal(0)
  const wizard = useSignal<WizardSession>({ token: '', nit: '' })
  const existing = useSignal<ExistingResolution | null>(null)
  const invoiceJson = useSignal(defaultInvoiceJson(new Date()))

  useEffect(() => {
    if (step.value !== FINISHED_STEP) return undefined
    const timer = setTimeout(() => navigate('/home'), FINISH_REDIRECT_MILLISECONDS)
    return (): void => clearTimeout(timer)
  }, [step.value, navigate])

  if (session.status === 'authenticated' && !session.user.isPlatformAdmin) {
    return <Alert tone='danger'>{t('registration.forbidden')}</Alert>
  }

  const next = (): void => {
    setSignal(step, step.value + 1)
  }

  const softwareSaved = (): void => {
    findInvoiceResolution(wizard.value.token, wizard.value.nit)
      .then(found => setSignal(existing, found))
      .catch(() => setSignal(existing, null))
    next()
  }

  return (
    <>
      <PageHeader title={t('registration.title')} />
      <Panel className={styles.card}>
        <Stepper
          steps={STEP_TITLES.map(title => t(title))}
          current={step.value}
          label={t('registration.title')}
          icons={STEP_ICONS.map(Icon => (
            <Icon key={Icon.name} size={25} aria-hidden='true' />
          ))}
        />
        <div className={styles.body}>
          {step.value === 0 && (
            <CompanyStep
              onCreated={created => {
                setSignal(wizard, created)
                next()
              }}
            />
          )}
          {step.value === 1 && <CertificateStep token={wizard.value.token} onSaved={next} />}
          {step.value === 2 && <SoftwareStep token={wizard.value.token} onSaved={softwareSaved} />}
          {step.value === 3 && (
            <ResolutionStep
              token={wizard.value.token}
              existing={existing.value}
              onSkip={() => {
                notify('info', t('registration.skipped'))
                next()
              }}
              onContinue={draft => {
                setSignal(invoiceJson, withResolution(invoiceJson.value, draft))
                next()
              }}
              onFinish={() => setSignal(step, FINISHED_STEP)}
            />
          )}
          {step.value === 4 && (
            <InvoiceStep
              token={wizard.value.token}
              json={invoiceJson.value}
              onJsonChange={json => setSignal(invoiceJson, json)}
              onClose={() => navigate('/home')}
            />
          )}
        </div>
      </Panel>
    </>
  )
}
