import type { ChangeEvent, FC, SubmitEvent, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCheck, FaCheckCircle, FaInfoCircle } from 'react-icons/fa'
import type { FieldErrors } from '../../api-client'
import { Alert, Button, SelectField, Spinner, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { saveResolution } from '../adapters/registration-api'
import { CREDIT_NOTE_RESOLUTION, HABILITATION_RESOLUTION } from '../consts'
import { failureMessage, joinedMessages, violationMessages } from '../functions'
import { resolutionViolations } from '../rules'
import type { CreditNoteDraft, ResolutionDraft, ResolutionField } from '../types'
import { CreditNoteFields } from '../CreditNoteFields'
import type { ResolutionStepProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const ResolutionStep: FC<ResolutionStepProps> = ({
  token,
  existing,
  onSkip,
  onContinue,
  onFinish,
}) => {
  useSignals()
  const draft = useSignal<ResolutionDraft>(HABILITATION_RESOLUTION)
  const creditNote = useSignal<CreditNoteDraft>(CREDIT_NOTE_RESOLUTION)
  const withCreditNote = useSignal(true)
  const errors = useSignal<FieldErrors>({})
  const busy = useSignal(false)

  const update =
    (name: ResolutionField) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      setSignal(draft, { ...draft.value, [name]: event.target.value })
    }

  const saveCreditNote = async (): Promise<void> => {
    if (!withCreditNote.value) return
    try {
      await saveResolution(token, creditNote.value)
      notify('success', t('registration.creditNoteCreated', { prefix: creditNote.value.prefix }))
    } catch (error) {
      const fieldErrors = failureMessage(error, '').errors
      const detail = fieldErrors ? `: ${Object.values(fieldErrors).flat().join(' ')}` : ''
      notify('warning', t('registration.creditNoteFailed', { detail }))
    }
  }

  const save = async (finish: boolean): Promise<void> => {
    const violations = violationMessages(resolutionViolations(draft.value))
    setSignal(errors, violations)
    if (Object.keys(violations).length > 0) {
      notify('warning', joinedMessages(violations))
      return
    }
    setSignal(busy, true)
    try {
      const response = await saveResolution(token, draft.value)
      if (!response.success) {
        notify('error', response.message || t('registration.resolutionFailed'))
        return
      }
      notify('success', response.message ?? '')
      if (finish) {
        await saveCreditNote()
        onFinish()
      } else {
        void saveCreditNote()
        onContinue(draft.value)
      }
    } catch (error) {
      const failure = failureMessage(error, t('registration.resolutionUnexpected'))
      if (failure.errors) setSignal(errors, failure.errors)
      notify('error', failure.message)
    } finally {
      setSignal(busy, false)
    }
  }

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    void save(false)
  }

  const field = (
    name: ResolutionField,
    label: string,
    { type = 'text', wide = false } = {}
  ): ReactElement => (
    <TextField
      id={`resolution-${name}`}
      name={name}
      type={type}
      label={label}
      value={String(draft.value[name])}
      onChange={update(name)}
      error={errors.value[name]?.[0]}
      className={wide ? styles.wide : undefined}
    />
  )

  return (
    <div>
      {existing ? (
        <Alert tone='success'>
          <strong>
            <FaCheckCircle aria-hidden='true' /> {t('registration.existingResolution')}
          </strong>
          <div className={styles.detail}>
            {t('registration.prefix')}: <strong>{existing.prefix}</strong> —{' '}
            {t('registration.resolutionNumberShort')}: <strong>{existing.resolution}</strong>.{' '}
            {t('registration.noNeed')}
            <Button variant='success' size='xs' className={styles.skip} onClick={onSkip}>
              {t('registration.skipStep')}
            </Button>
          </div>
        </Alert>
      ) : (
        <Alert tone='info'>
          <strong>
            <FaInfoCircle aria-hidden='true' /> {t('registration.defaultsTitle')}
          </strong>{' '}
          {t('registration.defaultsText')} (<em>SETP — 18760000001</em>).{' '}
          {t('registration.defaultsHint')}
        </Alert>
      )}
      <form
        id='resolution-step-form'
        className={styles.form}
        autoComplete='off'
        noValidate
        onSubmit={submit}
      >
        <SelectField
          id='resolution-type_document_id'
          label={t('registration.documentType')}
          value='1'
          options={[{ value: 1, label: t('registration.salesInvoice') }]}
          disabled
          error={errors.value.type_document_id?.[0]}
        />
        {field('prefix', t('registration.prefix'))}
        {field('resolution', t('registration.resolutionNumber'))}
        {field('resolution_date', t('registration.resolutionDate'), { type: 'date' })}
        {field('technical_key', t('registration.technicalKey'), { wide: true })}
        {field('from', t('registration.rangeFrom'), { type: 'number' })}
        {field('to', t('registration.rangeTo'), { type: 'number' })}
        {field('date_from', t('registration.validFrom'), { type: 'date' })}
        {field('date_to', t('registration.validTo'), { type: 'date' })}
        <div className={styles.wide}>
          <label className={styles.check}>
            <input
              type='checkbox'
              checked={withCreditNote.value}
              onChange={event => setSignal(withCreditNote, event.target.checked)}
            />{' '}
            {t('registration.creditNoteToo')} <b>{t('registration.creditNote')}</b>{' '}
            {t('registration.creditNoteWhy')}
          </label>
          <div className={styles.muted}>
            {t('registration.creditNoteRule')} <b>{t('registration.noTechnicalKey')}</b>.
          </div>
        </div>
        {withCreditNote.value && (
          <CreditNoteFields
            draft={creditNote.value}
            onChange={next => setSignal(creditNote, next)}
          />
        )}
      </form>
      <div className={styles.actions}>
        <Button type='submit' form='resolution-step-form' disabled={busy.value}>
          {busy.value && <Spinner label={t('common.saving')} />}
          {t('registration.nextOptional')}
        </Button>
        <Button variant='success' disabled={busy.value} onClick={() => void save(true)}>
          <FaCheck aria-hidden='true' /> {t('registration.finish')}
        </Button>
      </div>
    </div>
  )
}
