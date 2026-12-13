import { FaImage, FaSave, FaShieldAlt } from 'react-icons/fa'
import type { TabItem } from '../../design-system'
import { translate as t } from '../texts'
import type { EditTab, SubmitAction } from './types'

export const INFO_FORM_ID = 'editCompanyForm'

export const LOGO_FORM_ID = 'editLogoForm'

export const CERTIFICATE_FORM_ID = 'editCertificateForm'

export const ALLOWED_LOGO_TYPES = ['image/jpg', 'image/jpeg']

export const MAX_LOGO_BYTES = 2 * 1024 * 1024

export const NON_DIGITS = /\D/g

export const LOGO_REJECTION_MILLISECONDS = 4000

export const TOKEN_MISSING_MILLISECONDS = 2500

export const TOKEN_COPIED_MILLISECONDS = 2000

export const EDIT_TABS: readonly TabItem[] = [
  { id: 'info', label: t('companies.infoTab') },
  { id: 'logo', label: t('companies.logoTab') },
  { id: 'token', label: t('companies.tokenTab') },
  { id: 'certificate', label: t('companies.certificateTab') },
]

export const SUBMIT_ACTIONS: Readonly<Partial<Record<EditTab, SubmitAction>>> = {
  info: {
    form: INFO_FORM_ID,
    variant: 'primary',
    icon: FaSave,
    label: 'companies.saveInfo',
    busyLabel: 'common.saving',
  },
  logo: {
    form: LOGO_FORM_ID,
    variant: 'success',
    icon: FaImage,
    label: 'companies.saveLogo',
    busyLabel: 'companies.uploadingLogo',
  },
  certificate: {
    form: CERTIFICATE_FORM_ID,
    variant: 'warning',
    icon: FaShieldAlt,
    label: 'companies.saveCertificate',
    busyLabel: 'companies.updating',
  },
}
