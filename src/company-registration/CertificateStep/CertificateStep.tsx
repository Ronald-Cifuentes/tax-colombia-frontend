import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaFileAlt, FaShoppingCart } from 'react-icons/fa'
import type { FieldErrors } from '../../api-client'
import { readAsBase64, formText } from '../../browser'
import { uploadCertificate } from '../../companies'
import {
  Button,
  DropZone,
  FieldFrame,
  Spinner,
  TextField,
  buttonClassName,
} from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { CERTIFICATE_SHOP_URL } from '../consts'
import { failureMessage } from '../functions'
import type { CertificateStepProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CertificateStep: FC<CertificateStepProps> = ({ token, onSaved }) => {
  useSignals()
  const certificate = useSignal<{ name: string; base64: string } | null>(null)
  const errors = useSignal<FieldErrors>({})
  const busy = useSignal(false)

  const pick = async (file: File): Promise<void> => {
    setSignal(certificate, { name: file.name, base64: await readAsBase64(file) })
  }

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const password = formText(event.currentTarget, 'password')
    setSignal(busy, true)
    try {
      const response = await uploadCertificate(token, certificate.value?.base64 ?? '', password)
      if (response.success) {
        notify('success', response.message ?? '')
        setSignal(errors, {})
        onSaved()
      } else {
        notify('error', response.message ?? '')
      }
    } catch (error) {
      const failure = failureMessage(error, t('common.unexpectedError'))
      if (failure.errors) setSignal(errors, failure.errors)
      else notify('error', failure.message)
    } finally {
      setSignal(busy, false)
    }
  }

  return (
    <div className={styles.step}>
      <form id='certificate-form' className={styles.form} autoComplete='off' onSubmit={submit}>
        <TextField
          id='certificate-password'
          name='password'
          type='password'
          label={t('registration.password')}
          error={errors.value.password?.[0]}
        />
        <FieldFrame
          id='certificate-file'
          label={t('registration.file')}
          error={errors.value.certificate?.[0]}
        >
          <DropZone
            id='certificate-file'
            accept='.pfx,.p12'
            label={t('registration.file')}
            tip={t('registration.certificateTip')}
            onFile={file => void pick(file)}
          >
            {t('registration.dropCertificate')} <em>{t('registration.clickToLoad')}</em>
          </DropZone>
          {certificate.value && (
            <div className={styles.chosen}>
              <FaFileAlt aria-hidden='true' /> {certificate.value.name}
            </div>
          )}
        </FieldFrame>
      </form>
      <aside className={styles.help}>
        <FaFileAlt className={styles.helpIcon} aria-hidden='true' />
        <h5 className={styles.helpTitle}>{t('registration.noCertificate')}</h5>
        <p className={styles.helpText}>
          {t('registration.certificateNeeded')} <strong>.pfx / .p12</strong>{' '}
          {t('registration.certificateAuthorized')}
        </p>
        <a
          href={CERTIFICATE_SHOP_URL}
          target='_blank'
          rel='noopener noreferrer'
          className={buttonClassName('success', 'xs')}
        >
          <FaShoppingCart aria-hidden='true' /> {t('registration.buyCertificate')}
        </a>
      </aside>
      <div className={styles.actions}>
        <Button type='submit' form='certificate-form' disabled={busy.value}>
          {busy.value && <Spinner label={t('common.saving')} />}
          {t('common.next')}
        </Button>
      </div>
    </div>
  )
}
