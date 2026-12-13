import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { serverMessage, validationErrors, type FieldErrors, toWire } from '../../api-client'
import { Button, ConfigCard, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { PortalMessage, PublicLayout } from '../../layouts'
import { PORTAL_BRAND } from '../consts'
import type { PortalNotice } from '../types'
import type { PasswordResetFormProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'
import { formText } from '../../browser'

export const PasswordResetForm: FC<PasswordResetFormProps> = ({ onSubmit }) => {
  useSignals()
  const errors = useSignal<FieldErrors>({})
  const notice = useSignal<PortalNotice | null>(null)

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setSignal(errors, {})
    try {
      setSignal(
        notice,
        await onSubmit(
          toWire({
            password: formText(event.currentTarget, 'password'),
            passwordConfirmation: formText(event.currentTarget, 'password_confirmation'),
          })
        )
      )
    } catch (error) {
      setSignal(
        errors,
        validationErrors(error) ?? {
          password: [serverMessage(error, t('common.unexpectedError'))],
        }
      )
    }
  }

  if (notice.value) {
    return (
      <PortalMessage
        brand={PORTAL_BRAND}
        title={notice.value.title}
        message={notice.value.message}
        backLabel={t('portals.back')}
      />
    )
  }

  return (
    <PublicLayout brand={PORTAL_BRAND}>
      <div className={styles.column}>
        <ConfigCard title={t('portals.resetPassword')}>
          <form className={styles.form} onSubmit={submit}>
            <TextField
              id='password'
              name='password'
              type='password'
              label={t('portals.password')}
              autoComplete='new-password'
              required
              error={errors.value.password?.[0]}
            />
            <TextField
              id='password-confirm'
              name='password_confirmation'
              type='password'
              label={t('portals.confirmPassword')}
              autoComplete='new-password'
              required
              error={errors.value.password_confirmation?.[0]}
            />
            <div className={styles.actions}>
              <Button type='submit'>{t('portals.resetPassword')}</Button>
            </div>
          </form>
        </ConfigCard>
      </div>
    </PublicLayout>
  )
}
