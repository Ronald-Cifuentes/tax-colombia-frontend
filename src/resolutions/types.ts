export interface Resolution {
  id: number
  typeDocumentId: number
  typeDocumentName: string
  typeDocumentCode: string
  prefix: string
  resolution: string | null
  resolutionDate: string | null
  technicalKey: string | null
  from: number | null
  to: number | null
  dateFrom: string | null
  dateTo: string | null
  environmentId: number | null
}

export interface ResolutionPage {
  resolutions: readonly Resolution[]
  currentPage: number
  lastPage: number
}

export interface ResolutionInput {
  type_document_id: string
  prefix?: string
  resolution: string
  resolution_date: string
  technical_key: string
  from: string
  to: string
  date_from: string
  date_to: string
}

export interface ResolutionPrefill {
  prefix?: string
  resolution?: string
  resolution_date?: string
  technical_key?: string
  from?: string
  to?: string
  date_from?: string
  date_to?: string
}
