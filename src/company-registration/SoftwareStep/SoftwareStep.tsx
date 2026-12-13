import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaImage, FaInfoCircle } from 'react-icons/fa'
import type { FieldErrors } from '../../api-client'
import { Alert, Button, CarouselModal, Spinner, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { saveSoftware } from '../adapters/registration-api'
import { failureMessage, joinedMessages, violationMessages } from '../functions'
import { softwareViolations } from '../rules'
import { SOFTWARE_HELP_SLIDES } from './consts'
import type { SoftwareStepProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'
import { formText } from '../../browser'

export const SoftwareStep: FC<SoftwareStepProps> = ({ token, onSaved }) => {
  useSignals()
  const errors = useSignal<FieldErrors>({})
  const busy = useSignal(false)
  const previewing = useSignal(false)

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const id = formText(event.currentTarget, 'id')
    const pin = formText(event.currentTarget, 'pin')
    setSignal(errors, violationMessages(softwareViolations(id, pin)))
    if (Object.keys(errors.value).length > 0) {
      notify('warning', t('registration.softwareRequired'))
      return
    }
    setSignal(busy, true)
    try {
      const response = await saveSoftware(token, id, pin)
      if (response.success) {
        notify('success', response.message ?? '')
        onSaved()
      } else {
        notify('error', response.message || t('registration.softwareFailed'))
      }
    } catch (error) {
      const failure = failureMessage(error, t('registration.softwareUnexpected'))
      if (failure.errors) setSignal(errors, failure.errors)
      notify('error', failure.errors ? joinedMessages(failure.errors) : failure.message)
    } finally {
      setSignal(busy, false)
    }
  }

  return (
    <div>
      <form
        id='software-form'
        className={styles.form}
        autoComplete='off'
        noValidate
        onSubmit={submit}
      >
        <TextField
          id='software-id'
          name='id'
          label={t('registration.softwareId')}
          error={errors.value.id?.[0]}
        />
        <TextField
          id='software-pin'
          name='pin'
          label={t('registration.softwarePin')}
          error={errors.value.pin?.[0]}
        />
        <Alert tone='info' className={styles.help}>
          <strong>
            <FaInfoCircle aria-hidden='true' /> {t('registration.softwareWhere')}
          </strong>
          <div className={styles.helpBody}>
            {t('registration.softwarePortal')} <em>{t('registration.softwarePath')}</em>.{' '}
            {t('registration.softwareGenerates')}{' '}
            <strong>{t('registration.softwareIdentifier')}</strong>{' '}
            {t('registration.softwareAssigns')} <strong>PIN</strong>.{' '}
            <button
              type='button'
              className={styles.preview}
              onClick={() => setSignal(previewing, true)}
            >
              <FaImage aria-hidden='true' /> {t('common.preview')}
            </button>
          </div>
        </Alert>
      </form>
      <div className={styles.actions}>
        <Button type='submit' form='software-form' disabled={busy.value}>
          {busy.value && <Spinner label={t('common.saving')} />}
          {t('common.next')}
        </Button>
      </div>
      {previewing.value && (
        <CarouselModal
          title={t('registration.softwarePreviewTitle')}
          slides={SOFTWARE_HELP_SLIDES}
          onClose={() => setSignal(previewing, false)}
          labels={{
            close: t('common.close'),
            previous: t('common.previous'),
            next: t('common.next'),
          }}
        />
      )}
    </div>
  )
}
