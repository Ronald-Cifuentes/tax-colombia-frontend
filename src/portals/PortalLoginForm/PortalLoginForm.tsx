import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { serverMessage, validationErrors } from '../../api-client'
import { translate as t } from '../texts'
import type { PortalLoginFormProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'
import { formText } from '../../browser'

export const PortalLoginForm: FC<PortalLoginFormProps> = ({ onSubmit, forgotHref }) => {
  useSignals()
  const errorMessage = useSignal<string | null>(null)

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setSignal(errorMessage, null)
    try {
      await onSubmit(formText(event.currentTarget, 'password'))
    } catch (error) {
      setSignal(
        errorMessage,
        validationErrors(error)?.password?.[0] ?? serverMessage(error, t('common.unexpectedError'))
      )
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={[styles.group, errorMessage.value ? styles.hasError : ''].join(' ')}>
        <label htmlFor='password' className={styles.label}>
          {t('portals.password')}
        </label>
        <div className={styles.control}>
          <input
            id='password'
            name='password'
            type='password'
            className={styles.input}
            required
            autoFocus
            aria-invalid={errorMessage.value ? true : undefined}
            aria-describedby={errorMessage.value ? 'password-error' : undefined}
          />
          {errorMessage.value && (
            <span id='password-error' className={styles.help}>
              <strong>{errorMessage.value}</strong>
            </span>
          )}
        </div>
      </div>
      <div className={styles.group}>
        <div className={styles.actions}>
          <button type='submit' className={styles.primary}>
            {t('portals.signIn')}
          </button>
          {forgotHref && (
            <a className={styles.link} href={forgotHref}>
              {t('portals.forgot')}
            </a>
          )}
        </div>
      </div>
    </form>
  )
}
