import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { serverMessage, validationErrors, type FieldErrors } from '../../api-client'
import { SelectField, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { updateCompany } from '../adapters/companies-api'
import type { CompanyUpdate } from '../types'
import { verificationDigit } from '../verification-digit'
import { NON_DIGITS } from './consts'
import { toOptions } from './functions'
import type { CompanyInfoFormProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CompanyInfoForm: FC<CompanyInfoFormProps> = ({
  company,
  catalogs,
  formId,
  busy,
  onSaved,
}) => {
  useSignals()
  const nit = useSignal(company.identificationNumber)
  const dv = useSignal(company.dv)
  const errors = useSignal<FieldErrors>({})
  const lists = catalogs.status === 'ready' ? catalogs.data : null

  const changeNit = (value: string): void => {
    setSignal(nit, value.replace(NON_DIGITS, ''))
    setSignal(dv, verificationDigit(nit.value))
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget)) as unknown as CompanyUpdate
    setSignal(busy, true)
    setSignal(errors, {})
    try {
      const response = await updateCompany(company.id, values)
      notify('success', response.message ?? t('companies.updated'))
      onSaved()
    } catch (error) {
      const fieldErrors = validationErrors(error)
      if (fieldErrors) {
        setSignal(errors, fieldErrors)
        notify('error', t('common.fixFormErrors'))
      } else {
        notify('error', serverMessage(error, t('common.unexpectedError')))
      }
    } finally {
      setSignal(busy, false)
    }
  }

  const fieldError = (name: keyof CompanyUpdate): string | undefined => errors.value[name]?.[0]

  return (
    <form id={formId} className={styles.grid} onSubmit={handleSubmit}>
      <TextField
        id='identification_number'
        name='identification_number'
        label={t('companies.identificationNumber')}
        help={t('companies.identificationHelp')}
        error={fieldError('identification_number')}
        inputMode='numeric'
        value={nit.value}
        onChange={event => changeNit(event.target.value)}
        required
      />
      <TextField
        id='dv'
        name='dv'
        label={t('companies.dv')}
        help={t('companies.dvHelp')}
        error={fieldError('dv')}
        value={dv.value}
        readOnly
      />
      <SelectField
        id='type_document_identification_id'
        name='type_document_identification_id'
        label={t('companies.typeDocument')}
        error={fieldError('type_document_identification_id')}
        options={toOptions(lists?.type_document_identifications)}
        defaultValue={company.typeDocumentIdentificationId}
        required
      />
      <SelectField
        id='type_regime_id'
        name='type_regime_id'
        label={t('companies.typeRegime')}
        error={fieldError('type_regime_id')}
        options={toOptions(lists?.type_regimes)}
        defaultValue={company.typeRegimeId}
        required
      />
      <SelectField
        id='type_liability_id'
        name='type_liability_id'
        label={t('companies.typeLiability')}
        error={fieldError('type_liability_id')}
        options={toOptions(lists?.type_liabilities)}
        defaultValue={company.typeLiabilityId}
        required
      />
      <SelectField
        id='municipality_id'
        name='municipality_id'
        label={t('companies.municipality')}
        error={fieldError('municipality_id')}
        options={toOptions(lists?.municipalities)}
        defaultValue={company.municipalityId}
        required
      />
      <TextField
        id='merchant_registration'
        name='merchant_registration'
        label={t('companies.merchantRegistration')}
        error={fieldError('merchant_registration')}
        defaultValue={company.merchantRegistration}
      />
      <TextField
        id='phone'
        name='phone'
        label={t('companies.phone')}
        error={fieldError('phone')}
        defaultValue={company.phone}
      />
      <TextField
        id='address'
        name='address'
        label={t('companies.address')}
        error={fieldError('address')}
        defaultValue={company.address}
        className={styles.wide}
      />
    </form>
  )
}
