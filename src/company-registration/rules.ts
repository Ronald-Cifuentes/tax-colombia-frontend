import type {
  CompanyField,
  CompanyForm,
  ResolutionDraft,
  ResolutionField,
  Violation,
  Violations,
} from './types'

const COMPANY_FIELDS: readonly CompanyField[] = [
  'nit',
  'dv',
  'business_name',
  'merchant_registration',
  'phone',
  'email',
  'address',
  'department_id',
  'municipality_id',
  'type_document_identification_id',
  'type_liability_id',
  'type_organization_id',
  'type_regime_id',
]

const RUT_CRITICAL_FIELDS: readonly CompanyField[] = [
  'type_liability_id',
  'type_regime_id',
  'type_document_identification_id',
]

const RUT_GENERAL_FIELDS: readonly CompanyField[] = [
  'nit',
  'dv',
  'business_name',
  'merchant_registration',
  'phone',
  'email',
  'address',
  'department_id',
  'municipality_id',
]

const MAX_PREFIX_LENGTH = 4

const SALES_INVOICE_TYPE_DOCUMENT_ID = 1

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function companyViolations(form: CompanyForm): Violations<CompanyField> {
  return Object.fromEntries(
    COMPANY_FIELDS.filter(field => !form[field]).map(field => [field, 'required'])
  )
}

export function rutViolations(form: CompanyForm): Violations<CompanyField> {
  return {
    ...Object.fromEntries(
      RUT_CRITICAL_FIELDS.filter(field => !form[field]).map(field => [field, 'required'])
    ),
    ...Object.fromEntries(
      RUT_GENERAL_FIELDS.filter(field => !form[field]).map(field => [field, 'notDetected'])
    ),
  }
}

const isInteger = (value: string): boolean => value.trim() !== '' && Number.isInteger(Number(value))

const isIsoDate = (value: string): boolean => ISO_DATE.test(value)

type Check = readonly [field: ResolutionField, failed: boolean, violation: Violation]

function collect(checks: readonly Check[]): Violations<ResolutionField> {
  return Object.fromEntries(
    checks.filter(([, failed]) => failed).map(([field, , violation]) => [field, violation])
  )
}

function rangeChecks(draft: ResolutionDraft): Check[] {
  const ordered =
    isInteger(draft.from) && isInteger(draft.to) && Number(draft.to) <= Number(draft.from)
  return [
    ['type_document_id', !draft.type_document_id, 'typeRequired'],
    ['prefix', draft.prefix.length > MAX_PREFIX_LENGTH, 'prefixTooLong'],
    ['from', !isInteger(draft.from), 'fromInvalid'],
    ['to', !isInteger(draft.to), 'toInvalid'],
    ['to', ordered, 'toNotAfterFrom'],
  ]
}

function authorisationChecks(draft: ResolutionDraft): Check[] {
  const validity =
    isIsoDate(draft.date_from) &&
    isIsoDate(draft.date_to) &&
    Date.parse(draft.date_to) <= Date.parse(draft.date_from)
  return [
    ['resolution', !draft.resolution, 'resolutionRequired'],
    ['resolution_date', !isIsoDate(draft.resolution_date), 'resolutionDateRequired'],
    ['technical_key', !draft.technical_key, 'technicalKeyRequired'],
    ['date_from', !isIsoDate(draft.date_from), 'dateFromRequired'],
    ['date_to', !isIsoDate(draft.date_to), 'dateToRequired'],
    ['date_to', validity, 'dateToNotAfterFrom'],
  ]
}

export function resolutionViolations(draft: ResolutionDraft): Violations<ResolutionField> {
  const invoice = draft.type_document_id === SALES_INVOICE_TYPE_DOCUMENT_ID
  return collect([...rangeChecks(draft), ...(invoice ? authorisationChecks(draft) : [])])
}

export function softwareViolations(id: string, pin: string): Violations<'id' | 'pin'> {
  return id.trim() !== '' && pin.trim() !== ''
    ? {}
    : { id: 'softwareRequired', pin: 'softwareRequired' }
}
