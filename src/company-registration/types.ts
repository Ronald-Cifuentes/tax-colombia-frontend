export interface CompanyForm {
  nit: string
  dv: string
  business_name: string
  merchant_registration: string
  phone: string
  email: string
  address: string
  department_id: string
  municipality_id: string
  type_document_identification_id: string
  type_liability_id: string
  type_organization_id: string
  type_regime_id: string
}

export type CompanyField = keyof CompanyForm

export interface ResolutionDraft {
  type_document_id: number
  prefix: string
  resolution: string
  resolution_date: string
  technical_key: string
  from: string
  to: string
  date_from: string
  date_to: string
}

export type ResolutionField = keyof ResolutionDraft

export interface CreditNoteDraft {
  type_document_id: number
  prefix: string
  resolution: string
  from: string
  to: string
  date_from: string
  date_to: string
}

export interface ConfigResponse {
  success?: boolean
  message?: string
  error?: string
  token?: string
}

export interface RutExtraction {
  success: boolean
  message?: string
  fields?: Partial<Record<CompanyField, string | number | null>>
}

export interface ExistingResolution {
  prefix: string
  resolution: string | null
}

export type Violation =
  | 'required'
  | 'notDetected'
  | 'softwareRequired'
  | 'typeRequired'
  | 'prefixTooLong'
  | 'fromInvalid'
  | 'toInvalid'
  | 'toNotAfterFrom'
  | 'resolutionRequired'
  | 'resolutionDateRequired'
  | 'technicalKeyRequired'
  | 'dateFromRequired'
  | 'dateToRequired'
  | 'dateToNotAfterFrom'

export type Violations<Field extends string> = Partial<Record<Field, Violation>>

type JsonTokenKind = 'key' | 'string' | 'boolean' | 'number' | 'comment' | 'plain'

export interface JsonToken {
  kind: JsonTokenKind
  text: string
}

export type ParsedJson = { ok: true; data: unknown } | { ok: false; error: string }

export interface WizardSession {
  token: string
  nit: string
}
