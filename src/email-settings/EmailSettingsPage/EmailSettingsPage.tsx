import type { FC, SubmitEvent } from 'react'
import { Link, useParams } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaArrowLeft } from 'react-icons/fa'
import { errorMessage, useRemoteData, validationErrors, type FieldErrors } from '../../api-client'
import {
  Alert,
  Button,
  ConfigCard,
  SelectField,
  TextField,
  buttonClassName,
} from '../../design-system'
import { translate as t } from '../texts'
import { PageHeader } from '../../layouts'
import { fetchMailSettings, saveMailSettings } from '../adapters/mail-settings-api'
import type { MailSettingsUpdate } from '../types'
import { ENCRYPTIONS } from './consts'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const EmailSettingsPage: FC = () => {
  useSignals()
  const { companyId = '' } = useParams<{ companyId: string }>()
  const page = useRemoteData(`mail-${companyId}`, () => fetchMailSettings(companyId))
  const errors = useSignal<FieldErrors>({})
  const outcome = useSignal<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const state = page.state.value

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const values = Object.fromEntries(
      new FormData(event.currentTarget)
    ) as unknown as MailSettingsUpdate
    setSignal(errors, {})
    try {
      await saveMailSettings(companyId, values)
      setSignal(outcome, { tone: 'success', text: t('emailSettings.saved') })
      page.reload()
    } catch (error) {
      const fieldErrors = validationErrors(error)
      if (fieldErrors) setSignal(errors, fieldErrors)
      else setSignal(outcome, { tone: 'danger', text: t('emailSettings.failed') })
    }
  }

  const back = (
    <Link href='/home' className={buttonClassName('secondary', 'sm')}>
      <FaArrowLeft aria-hidden='true' /> {t('common.back')}
    </Link>
  )

  if (state.status === 'loading')
    return <PageHeader title={t('emailSettings.title')} actions={back} />
  if (state.status === 'failed') {
    return (
      <>
        <PageHeader title={t('emailSettings.title')} actions={back} />
        <Alert tone='danger'>{t('common.loadFailed', { reason: errorMessage(state.error) })}</Alert>
      </>
    )
  }

  const { settings } = state.data
  const fieldError = (name: keyof MailSettingsUpdate): string | undefined => errors.value[name]?.[0]

  return (
    <>
      <PageHeader
        title={t('emailSettings.title')}
        subtitle={
          <span className={styles.subtitle}>
            {`${state.data.companyName} - ${state.data.companyEmail} - ${state.data.identificationNumber}-${state.data.dv}`}
          </span>
        }
        actions={back}
      />
      <ConfigCard
        title={settings.hasCustomConfig ? t('emailSettings.custom') : t('emailSettings.system')}
      >
        {outcome.value && (
          <Alert
            tone={outcome.value.tone}
            onDismiss={() => setSignal(outcome, null)}
            dismissLabel={t('common.close')}
          >
            {outcome.value.text}
          </Alert>
        )}
        <form key={settings.host + settings.port} onSubmit={handleSubmit}>
          <div className={styles.row}>
            <TextField
              id='mail_host'
              name='mail_host'
              label={t('emailSettings.host')}
              defaultValue={settings.host}
              error={fieldError('mail_host')}
              className={styles.half}
              required
            />
            <TextField
              id='mail_port'
              name='mail_port'
              type='number'
              label={t('emailSettings.port')}
              defaultValue={settings.port}
              error={fieldError('mail_port')}
              className={styles.quarter}
              required
            />
            <SelectField
              id='mail_encryption'
              name='mail_encryption'
              label={t('emailSettings.encryption')}
              options={ENCRYPTIONS}
              defaultValue={settings.encryption}
              error={fieldError('mail_encryption')}
              className={styles.quarter}
              required
            />
          </div>
          <div className={styles.row}>
            <TextField
              id='mail_username'
              name='mail_username'
              label={t('emailSettings.username')}
              defaultValue={settings.username}
              error={fieldError('mail_username')}
              className={styles.half}
              required
            />
            <TextField
              id='mail_password'
              name='mail_password'
              type='password'
              label={t('emailSettings.password')}
              placeholder={
                settings.hasCustomConfig
                  ? t('emailSettings.newPassword')
                  : t('emailSettings.passwordPlaceholder')
              }
              help={settings.hasCustomConfig ? t('emailSettings.keepPassword') : undefined}
              error={fieldError('mail_password')}
              className={styles.half}
              required={!settings.hasCustomConfig}
            />
          </div>
          <div className={styles.row}>
            <TextField
              id='mail_from_address'
              name='mail_from_address'
              type='email'
              label={t('emailSettings.fromAddress')}
              placeholder={t('emailSettings.fromAddressPlaceholder')}
              defaultValue={settings.fromAddress}
              help={t('emailSettings.fromAddressHelp')}
              error={fieldError('mail_from_address')}
              className={styles.half}
            />
            <TextField
              id='mail_from_name'
              name='mail_from_name'
              label={t('emailSettings.fromName')}
              placeholder={t('emailSettings.fromNamePlaceholder')}
              defaultValue={settings.fromName}
              help={t('emailSettings.fromNameHelp')}
              error={fieldError('mail_from_name')}
              className={styles.half}
            />
          </div>
          <div className={styles.actions}>
            <Link href='/home' className={buttonClassName('secondary', 'md', styles.backButton)}>
              {t('common.back')}
            </Link>
            <Button type='submit'>{t('emailSettings.save')}</Button>
          </div>
        </form>
      </ConfigCard>
    </>
  )
}
