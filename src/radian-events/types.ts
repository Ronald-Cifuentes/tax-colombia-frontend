export interface ReceivedDocument {
  id: number
  typeDocumentId: number
  typeDocumentName: string
  dateIssue: string
  sellerNit: string
  sellerDv: string
  sellerName: string
  prefix: string
  number: string
  totalTax: number
  total: number
  xml: string
  pdf: string
  cufe: string
  acknowledged: boolean
  goodsReceived: boolean
  accepted: boolean
  rejected: boolean
}

export interface ReceivedDocumentPage {
  documents: readonly ReceivedDocument[]
  currentPage: number
  lastPage: number
  total: number
}

export interface EventQuery {
  field: string
  term: string
  to: string
  page: number
}

export type EventCode = 1 | 2 | 3 | 4

export interface EventOutcome {
  success: boolean
  message: string
}
