import type { FC, SubmitEvent } from 'react'
import { useLocation } from 'wouter'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { TbLogin2 } from 'react-icons/tb'
import { validationErrors, type FieldErrors } from '../../api-client'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { signIn } from '../session-actions'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'
import { formText } from '../../browser'

export const LoginPage: FC = () => {
  useSignals()
  const [, navigate] = useLocation()
  const errors = useSignal<FieldErrors>({})
  const isSubmitting = useSignal(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setSignal(isSubmitting, true)
    try {
      await signIn({
        email: formText(event.currentTarget, 'email'),
        password: formText(event.currentTarget, 'password'),
        remember: new FormData(event.currentTarget).has('remember'),
      })
      navigate('/home', { replace: true })
    } catch (error) {
      const fieldErrors = validationErrors(error)
      if (fieldErrors) setSignal(errors, fieldErrors)
      else notify('error', t('common.unexpectedError'))
    } finally {
      setSignal(isSubmitting, false)
    }
  }

  const emailError = errors.value.email?.[0]
  const passwordError = errors.value.password?.[0]

  return (
    <div className={styles.page}>
      <p className={styles.brand}>{t('authentication.brand')}</p>
      <div className={styles.card}>
        <div>
          <h1 className={styles.title}>{t('authentication.title')}</h1>
          <p className={styles.subtitle}>{t('authentication.subtitle')}</p>
        </div>
        <form className={styles.form} onSubmit={handleSubmit} noValidate={false}>
          <div className={styles.group}>
            <label htmlFor='email' className={styles.label}>
              {t('authentication.email')}
            </label>
            <input
              id='email'
              type='email'
              name='email'
              className={styles.control}
              placeholder={t('authentication.emailPlaceholder')}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'email-error' : undefined}
              required
              autoFocus
            />
            {emailError && (
              <strong id='email-error' className={styles.error}>
                {emailError}
              </strong>
            )}
          </div>
          <div className={[styles.group, styles.last].join(' ')}>
            <label htmlFor='password' className={styles.label}>
              {t('authentication.password')}
            </label>
            <input
              id='password'
              type='password'
              name='password'
              className={styles.control}
              placeholder={t('authentication.passwordPlaceholder')}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? 'password-error' : undefined}
              required
            />
            {passwordError && (
              <strong id='password-error' className={styles.error}>
                {passwordError}
              </strong>
            )}
          </div>
          <label className={styles.remember}>
            <input type='checkbox' name='remember' className={styles.checkbox} />
            {t('authentication.remember')}
          </label>
          <button type='submit' className={styles.submit} disabled={isSubmitting.value}>
            <TbLogin2 aria-hidden='true' size={20} />
            {t('authentication.submit')}
          </button>
          <p className={styles.edition}>
            <a href='https://facturalatam.com' target='_blank' rel='noopener noreferrer'>
              {t('authentication.editionPrefix')}
            </a>{' '}
            {t('authentication.editionSuffix')}
          </p>
        </form>
      </div>
    </div>
  )
}
