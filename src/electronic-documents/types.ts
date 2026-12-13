export type DocumentListScope = 'invoice' | 'support' | 'all'

interface DocumentClient {
  name: string | null
  identificationNumber: string | null
  dv: string | null
  documentTypeName: string | null
}

export interface IssuedDocument {
  id: number
  companyNit: string
  prefix: string
  number: string
  dateIssue: string
  ambientId: number
  isValid: boolean
  typeDocumentId: number
  typeDocumentName: string
  client: DocumentClient | null
  totalTax: number
  subtotal: number
  total: number
  xml: string
  pdf: string
  cufe: string | null
  responseDian: unknown
  requestApi: InvoiceRequest | null
}

export interface DocumentPage {
  documents: readonly IssuedDocument[]
  currentPage: number
  lastPage: number
  total: number
}

export interface DocumentQuery {
  field: string
  term: string
  to: string
  page: number
}

export interface InvoiceRequest {
  sendmail?: boolean
  sendmailtome?: boolean
  head_note?: string
  foot_note?: string
  customer?: unknown
  allowance_charges?: unknown
  tax_totals?: unknown
  legal_monetary_totals?: unknown
  invoice_lines?: readonly InvoiceLineRequest[]
}

interface InvoiceLineRequest {
  unit_measure_id?: unknown
  invoiced_quantity?: unknown
  line_extension_amount?: unknown
  free_of_charge_indicator?: unknown
  tax_totals?: unknown
  description?: unknown
  notes?: string
  code?: unknown
  type_item_identification_id?: unknown
  price_amount?: unknown
  base_quantity?: unknown
}

export interface DocumentRecord {
  key: number
  number: string
  client: string
  currency: string
  date: string
  sale: string
  totalDiscount: string
  totalTax: string
  subtotal: string
  total: string
  xml: string
  pdf: string
}
