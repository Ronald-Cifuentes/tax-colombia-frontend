import type { ChangeEvent, FC, SubmitEvent, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import type { FieldErrors } from '../../api-client'
import { useRemoteData } from '../../api-client'
import { fetchCatalogs, type CatalogEntry } from '../../catalogs'
import { Button, SelectField, Spinner, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { createCompany, extractRut } from '../adapters/registration-api'
import { EMPTY_COMPANY } from '../consts'
import { failureMessage, violationMessages } from '../functions'
import { companyViolations, rutViolations } from '../rules'
import { RutUpload } from '../RutUpload'
import type { CompanyField, CompanyForm } from '../types'
import { COMPANY_CATALOGS, EMPTY_CATALOGS, FIELD_SPANS } from './consts'
import { toOptions } from './functions'
import type { CompanyStepProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const CompanyStep: FC<CompanyStepProps> = ({ onCreated }) => {
  useSignals()
  const form = useSignal<CompanyForm>(EMPTY_COMPANY)
  const errors = useSignal<FieldErrors>({})
  const busy = useSignal(false)
  const rut = useSignal<{ name: string | null; progress: number }>({ name: null, progress: 0 })
  const catalogs = useRemoteData('registration-catalogs', () => fetchCatalogs(COMPANY_CATALOGS))
  const lists = catalogs.state.value.status === 'ready' ? catalogs.state.value.data : EMPTY_CATALOGS
  const municipalities = lists.municipalities.filter(
    entry => String(entry.departmentId) === form.value.department_id
  )

  const update =
    (field: CompanyField) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
      setSignal(form, { ...form.value, [field]: event.target.value })
    }

  const loadRut = async (file: File): Promise<void> => {
    setSignal(form, EMPTY_COMPANY)
    setSignal(errors, {})
    setSignal(rut, { name: file.name, progress: 100 })
    try {
      const extraction = await extractRut(file)
      if (!extraction.success) {
        notify('error', extraction.message ?? t('registration.rutFailed'))
        return
      }
      const fields = Object.fromEntries(
        Object.entries(extraction.fields ?? {}).map(([field, value]) => [
          field,
          value === null ? '' : String(value),
        ])
      )
      setSignal(form, { ...EMPTY_COMPANY, ...fields })
      notify('success', t('registration.rutLoaded'))
      setSignal(errors, violationMessages(rutViolations(form.value)))
    } catch {
      notify('error', t('registration.rutFailed'))
    }
  }

  const resetRut = (): void => {
    setSignal(rut, { name: null, progress: 0 })
    setSignal(form, EMPTY_COMPANY)
    setSignal(errors, {})
  }

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const violations = violationMessages(companyViolations(form.value))
    setSignal(errors, violations)
    if (Object.keys(violations).length > 0) {
      notify('warning', t('registration.completeRequired'))
      return
    }
    setSignal(busy, true)
    try {
      const response = await createCompany(form.value)
      if (response.success) {
        notify('success', response.message ?? '')
        onCreated({ token: response.token ?? '', nit: form.value.nit })
      } else {
        notify('error', response.error || response.message || t('registration.companyFailed'))
      }
    } catch (error) {
      const failure = failureMessage(error, t('registration.companyUnexpected'))
      if (failure.errors) setSignal(errors, failure.errors)
      notify('error', failure.message)
    } finally {
      setSignal(busy, false)
    }
  }

  const fieldError = (field: CompanyField): string | undefined => errors.value[field]?.[0]
  const text = (field: CompanyField, label: string): ReactElement => (
    <TextField
      id={`company-${field}`}
      name={field}
      label={label}
      value={form.value[field]}
      onChange={update(field)}
      error={fieldError(field)}
      className={styles[FIELD_SPANS[field]]}
    />
  )
  const select = (
    field: CompanyField,
    label: string,
    entries: readonly CatalogEntry[]
  ): ReactElement => (
    <SelectField
      id={`company-${field}`}
      name={field}
      label={label}
      value={form.value[field]}
      onChange={update(field)}
      options={toOptions(entries)}
      placeholder={t('registration.select')}
      error={fieldError(field)}
      className={styles[FIELD_SPANS[field]]}
    />
  )

  return (
    <div className={styles.step}>
      <div className={styles.rut}>
        <RutUpload
          fileName={rut.value.name}
          progress={rut.value.progress}
          onSelect={file => void loadRut(file)}
          onReset={resetRut}
        />
      </div>
      <form
        id='company-form'
        className={styles.form}
        autoComplete='off'
        noValidate
        onSubmit={submit}
      >
        {select(
          'type_document_identification_id',
          t('registration.documentType'),
          lists.type_document_identifications
        )}
        {text('nit', t('registration.documentNumber'))}
        {text('dv', t('registration.dv'))}
        {text('business_name', t('registration.businessName'))}
        {text('merchant_registration', t('registration.merchantRegistration'))}
        {text('phone', t('registration.phone'))}
        {text('email', t('registration.email'))}
        {text('address', t('registration.address'))}
        {select('department_id', t('registration.department'), lists.departments)}
        {select('municipality_id', t('registration.municipality'), municipalities)}
        {select('type_liability_id', t('registration.liability'), lists.type_liabilities)}
        {select('type_organization_id', t('registration.organization'), lists.type_organizations)}
        {select('type_regime_id', t('registration.regime'), lists.type_regimes)}
      </form>
      <div className={styles.actions}>
        <Button type='submit' form='company-form' disabled={busy.value}>
          {busy.value && <Spinner label={t('common.saving')} />}
          {t('common.next')}
        </Button>
      </div>
    </div>
  )
}
