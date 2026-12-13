import type { FC, SubmitEvent } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { serverMessage } from '../../api-client'
import { readAsBase64, readAsDataUrl } from '../../browser'
import { FileField } from '../../design-system'
import { translate as t } from '../texts'
import { notify } from '../../notifications'
import { uploadLogo } from '../adapters/companies-api'
import { ALLOWED_LOGO_TYPES, LOGO_REJECTION_MILLISECONDS, MAX_LOGO_BYTES } from './consts'
import type { CompanyFormProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../local-state'

export const LogoForm: FC<CompanyFormProps> = ({ company, formId, busy }) => {
  useSignals()
  const file = useSignal<File | null>(null)
  const preview = useSignal<string | null>(null)

  const reject = (message: string, input: HTMLInputElement): void => {
    notify('error', message, LOGO_REJECTION_MILLISECONDS)
    input.value = ''
    setSignal(file, null)
    setSignal(preview, null)
  }

  const choose = async (chosen: File | null, input: HTMLInputElement): Promise<void> => {
    if (!chosen) {
      setSignal(file, null)
      setSignal(preview, null)
      return
    }
    if (!ALLOWED_LOGO_TYPES.includes(chosen.type)) {
      reject(t('companies.invalidLogoType'), input)
    } else if (chosen.size > MAX_LOGO_BYTES) {
      reject(t('companies.logoTooLarge'), input)
    } else {
      setSignal(file, chosen)
      setSignal(preview, await readAsDataUrl(chosen))
    }
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const form = event.currentTarget
    if (!file.value) {
      notify('error', t('companies.logoRequired'))
      return
    }
    setSignal(busy, true)
    try {
      await uploadLogo(company.apiToken, await readAsBase64(file.value))
      notify('success', t('companies.logoUpdated'))
      form.reset()
      setSignal(file, null)
      setSignal(preview, null)
    } catch (error) {
      notify('error', serverMessage(error, t('companies.logoFailed')))
    } finally {
      setSignal(busy, false)
    }
  }

  return (
    <form id={formId} onSubmit={handleSubmit}>
      <FileField
        id='logo-upload'
        label={t('companies.logo')}
        placeholder={t('companies.chooseFile')}
        buttonLabel={t('companies.browse')}
        fileName={file.value?.name ?? null}
        accept='image/jpeg'
        help={t('companies.logoHelp')}
        onSelect={(chosen, input) => void choose(chosen, input)}
      />
      {preview.value && (
        <div className={styles.preview}>
          <h6>{t('companies.logoPreview')}</h6>
          <img
            src={preview.value}
            alt={t('companies.logoPreviewAlt')}
            className={styles.previewImage}
          />
        </div>
      )}
    </form>
  )
}
