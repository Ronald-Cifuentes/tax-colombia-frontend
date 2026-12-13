import type { FC, SubmitEvent, ReactElement } from 'react'
import { FaCheckCircle } from 'react-icons/fa'
import { TbDeviceFloppy } from 'react-icons/tb'
import { serverMessage, validationErrors } from '../../api-client'
import { Alert, Button, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { saveSoftware } from '../adapters/enablement-api'
import type { SoftwareFormProps } from './types'
import styles from './styles.module.scss'
import { formText } from '../../browser'

export const SoftwareForm: FC<SoftwareFormProps> = ({ company, scope, onSaved, onFailed }) => {
  const software = company.environments[scope].software

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    try {
      const outcome = await saveSoftware(company.identificationNumber, scope, {
        id: formText(event.currentTarget, 'id'),
        pin: formText(event.currentTarget, 'pin'),
      })
      onSaved(outcome.message ?? t('enablement.softwareSaved'))
    } catch (error) {
      const fieldErrors = validationErrors(error)
      onFailed(
        fieldErrors
          ? Object.values(fieldErrors).flat()
          : [serverMessage(error, t('common.unexpectedError'))]
      )
    }
  }

  const label = (text: string): ReactElement => (
    <strong>
      {text} <span className={styles.required}>*</span>
    </strong>
  )

  return (
    <>
      {software && (
        <Alert tone='success'>
          <FaCheckCircle aria-hidden='true' />{' '}
          <strong>{t('enablement.softwareExistsTitle')}</strong>{' '}
          {t('enablement.softwareExistsText')} <strong>{t('common.next')}</strong>.
        </Alert>
      )}
      <form key={software?.identifier ?? 'new'} onSubmit={handleSubmit}>
        <div className={styles.row}>
          <TextField
            id={`${scope}-software-id`}
            name='id'
            label={label(t('enablement.softwareId'))}
            defaultValue={software?.identifier}
            placeholder={t('enablement.softwareIdPlaceholder')}
            help={t('enablement.softwareIdHelp')}
            required
          />
          <TextField
            id={`${scope}-software-pin`}
            name='pin'
            label={label(t('enablement.softwarePin'))}
            defaultValue={software?.pin}
            placeholder={t('enablement.softwarePinPlaceholder')}
            help={t('enablement.softwarePinHelp')}
            required
          />
        </div>
        <div className={styles.actions}>
          <Button type='submit'>
            <TbDeviceFloppy size={18} aria-hidden='true' />
            {software ? t('enablement.updateSoftware') : t('enablement.createSoftware')}
          </Button>
        </div>
      </form>
    </>
  )
}
