export interface PortalDocument {
  id: number
  typeDocumentId: number
  typeDocumentName: string
  dateIssue: string
  companyNit: string
  customer: string
  prefix: string
  number: string
  xml: string
  pdf: string
  tacitlyAccepted: boolean
}

export interface PortalDocumentPage {
  documents: readonly PortalDocument[]
  currentPage: number
  lastPage: number
}

export interface PortalNotice {
  title: string
  message: string
}

export interface PortalSearchQuery {
  field: string
  value: string
  page: number
}

export interface PasswordChange {
  password: string
  password_confirmation: string
}

export type DocumentColumnSet = 'owner' | 'seller' | 'customer'

export type RecoveryParty = 'seller' | 'customer'
