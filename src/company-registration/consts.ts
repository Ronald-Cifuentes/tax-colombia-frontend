import type { TranslationKey } from './texts'
import type { CompanyForm, CreditNoteDraft, ResolutionDraft, Violation } from './types'
import { toWire } from '../api-client'

export const EMPTY_COMPANY: CompanyForm = toWire({
  nit: '',
  dv: '',
  businessName: '',
  merchantRegistration: '',
  phone: '',
  email: '',
  address: '',
  departmentId: '',
  municipalityId: '',
  typeDocumentIdentificationId: '',
  typeLiabilityId: '',
  typeOrganizationId: '',
  typeRegimeId: '',
})

export const HABILITATION_RESOLUTION: ResolutionDraft = toWire({
  typeDocumentId: 1,
  prefix: 'SETP',
  resolution: '18760000001',
  resolutionDate: '2019-01-19',
  technicalKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
  from: '990000000',
  to: '995000000',
  dateFrom: '2019-01-19',
  dateTo: '2030-01-19',
})

export const CREDIT_NOTE_RESOLUTION: CreditNoteDraft = toWire({
  typeDocumentId: 4,
  prefix: 'NC',
  resolution: '1',
  from: '1',
  to: '99999999',
  dateFrom: '2019-01-19',
  dateTo: '2030-01-19',
})

export const VIOLATION_MESSAGES: Readonly<Record<Violation, TranslationKey>> = {
  required: 'registration.required',
  notDetected: 'registration.notDetected',
  softwareRequired: 'registration.softwareRequired',
  typeRequired: 'registration.typeRequired',
  prefixTooLong: 'registration.prefixTooLong',
  fromInvalid: 'registration.fromInvalid',
  toInvalid: 'registration.toInvalid',
  toNotAfterFrom: 'registration.toNotAfterFrom',
  resolutionRequired: 'registration.resolutionRequired',
  resolutionDateRequired: 'registration.resolutionDateRequired',
  technicalKeyRequired: 'registration.technicalKeyRequired',
  dateFromRequired: 'registration.dateFromRequired',
  dateToRequired: 'registration.dateToRequired',
  dateToNotAfterFrom: 'registration.dateToNotAfterFrom',
}

export const POSTMAN_URL = 'https://documenter.getpostman.com/view/1431398/2sAY4uCido#intro'

export const CERTIFICATE_SHOP_URL = 'https://facturalatam.com/certificados-digitales/'
