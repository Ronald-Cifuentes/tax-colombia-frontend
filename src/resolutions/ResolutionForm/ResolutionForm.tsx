import type { FC, SubmitEvent, ReactElement } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaInfoCircle } from 'react-icons/fa'
import { serverMessage, validationErrors, type FieldErrors } from '../../api-client'
import { Alert, SelectField, TextField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { createResolution, updateResolution } from '../adapters/resolutions-api'
import { isSimpleResolution } from '../rules'
import type { ResolutionInput } from '../types'
import type { ResolutionFormProps } from './types'
import { PREFIX_MAX_LENGTH } from './consts'
import { initialType, resolutionDefaults } from './functions'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const ResolutionForm: FC<ResolutionFormProps> = ({
  formId,
  nit,
  mode,
  typeDocuments,
  busy,
  onSaved,
  resolution,
  prefill = {},
  defaultTypeDocumentId,
  markRequired = true,
  technicalKeyApplies = true,
  children,
}) => {
  useSignals()
  const errors = useSignal<FieldErrors>({})
  const typeId = useSignal(initialType(resolution, defaultTypeDocumentId))
  const defaults = resolutionDefaults(resolution, prefill)
  const simple = isSimpleResolution(
    typeDocuments.find(entry => String(entry.id) === typeId.value)?.code
  )
  const required = (label: string): string => (markRequired ? `${label} *` : label)
  const fieldError = (name: keyof ResolutionInput): string | undefined => errors.value[name]?.[0]

  const prefixField = (): ReactElement =>
    mode === 'edit' ? (
      <TextField
        id='prefix'
        label={t('resolutions.prefix')}
        defaultValue={defaults.prefix}
        help={t('resolutions.prefixLocked')}
        readOnly
      />
    ) : (
      <TextField
        id='prefix'
        name='prefix'
        label={required(t('resolutions.prefix'))}
        maxLength={PREFIX_MAX_LENGTH}
        defaultValue={defaults.prefix}
        error={fieldError('prefix')}
      />
    )

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const input = Object.fromEntries(
      new FormData(event.currentTarget)
    ) as unknown as ResolutionInput
    setSignal(busy, true)
    setSignal(errors, {})
    try {
      const outcome =
        mode === 'edit' && resolution
          ? await updateResolution(nit, resolution.id, input)
          : await createResolution(nit, input)
      notify('success', outcome.message ?? t('resolutions.saved'))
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

  return (
    <form id={formId} className={styles.grid} onSubmit={handleSubmit}>
      <SelectField
        id='type_document_id'
        name='type_document_id'
        label={required(t('resolutions.typeDocument'))}
        placeholder={t('resolutions.chooseTypeDocument')}
        options={typeDocuments.map(entry => ({ value: entry.id, label: entry.name }))}
        value={typeId.value}
        onChange={event => setSignal(typeId, event.target.value)}
        error={fieldError('type_document_id')}
      />
      {prefixField()}
      {simple && (
        <Alert tone='info' className={styles.wide}>
          <FaInfoCircle aria-hidden='true' /> <strong>{t('resolutions.simpleTitle')}</strong>{' '}
          {t('resolutions.simpleText')}
        </Alert>
      )}
      <TextField
        id='resolution'
        name='resolution'
        label={required(t('resolutions.number'))}
        defaultValue={defaults.resolution}
        error={fieldError('resolution')}
      />
      <TextField
        id='resolution_date'
        name='resolution_date'
        type='date'
        label={required(t('resolutions.date'))}
        defaultValue={defaults.resolution_date}
        error={fieldError('resolution_date')}
      />
      <TextField
        id='technical_key'
        name='technical_key'
        label={required(t('resolutions.technicalKey'))}
        defaultValue={defaults.technical_key}
        error={fieldError('technical_key')}
        readOnly={!technicalKeyApplies}
        placeholder={technicalKeyApplies ? undefined : t('resolutions.technicalKeyNotApplicable')}
        className={styles.wide}
      />
      <TextField
        id='from'
        name='from'
        type='number'
        min={1}
        label={required(t('resolutions.from'))}
        defaultValue={defaults.from}
        error={fieldError('from')}
      />
      <TextField
        id='to'
        name='to'
        type='number'
        min={1}
        label={required(t('resolutions.to'))}
        defaultValue={defaults.to}
        error={fieldError('to')}
      />
      <TextField
        id='date_from'
        name='date_from'
        type='date'
        label={required(t('resolutions.dateFrom'))}
        defaultValue={defaults.date_from}
        error={fieldError('date_from')}
      />
      <TextField
        id='date_to'
        name='date_to'
        type='date'
        label={required(t('resolutions.dateTo'))}
        defaultValue={defaults.date_to}
        error={fieldError('date_to')}
      />
      {children}
    </form>
  )
}
