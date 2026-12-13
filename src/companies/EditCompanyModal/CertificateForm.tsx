import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa'
import { serverMessage } from '../../api-client'
import { readAsBase64, formText } from '../../browser'
import { Alert, FileField, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { uploadCertificate } from '../adapters/companies-api'
import { formatExpiry } from './functions'
import type { CertificateFormProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CertificateForm: FC<CertificateFormProps> = ({ company, formId, busy, onSaved }) => {
  useSignals()
  const file = useSignal<File | null>(null)
  const certificate = company.certificate

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const password = formText(event.currentTarget, 'password').trim()
    if (!file.value) {
      notify('error', t('companies.certificateRequired'))
      return
    }
    if (!password) {
      notify('error', t('companies.certificatePasswordRequired'))
      return
    }
    setSignal(busy, true)
    try {
      const response = await uploadCertificate(
        company.apiToken,
        await readAsBase64(file.value),
        password
      )
      notify('success', response.message ?? t('companies.certificateUpdated'))
      onSaved()
    } catch (error) {
      notify('error', serverMessage(error, t('companies.certificateFailed')))
    } finally {
      setSignal(busy, false)
    }
  }

  return (
    <form id={formId} onSubmit={handleSubmit}>
      {certificate ? (
        <Alert tone='info' className={styles.notice}>
          <FaCheckCircle aria-hidden='true' className={styles.noticeIcon} />
          <strong>{t('companies.certificateLoaded')}</strong> {certificate.name}
          {certificate.expiresOn && (
            <>
              {' — '}
              {t('companies.certificateExpires')}{' '}
              <strong>{formatExpiry(certificate.expiresOn)}</strong>
            </>
          )}
        </Alert>
      ) : (
        <Alert tone='warning' className={styles.notice}>
          <FaExclamationTriangle aria-hidden='true' className={styles.noticeIcon} />
          {t('companies.noCertificate')}
        </Alert>
      )}
      <div className={styles.columns}>
        <TextField
          id='cert-password-input'
          name='password'
          type='password'
          label={t('companies.certificatePassword')}
          placeholder={t('companies.certificatePasswordPlaceholder')}
        />
        <FileField
          id='cert-file-input'
          label={t('companies.certificateFile')}
          placeholder={t('companies.chooseFile')}
          buttonLabel={t('companies.browse')}
          fileName={file.value?.name ?? null}
          accept='.pfx,.p12'
          help={t('companies.certificateHelp')}
          onSelect={chosen => setSignal(file, chosen)}
        />
      </div>
    </form>
  )
}
