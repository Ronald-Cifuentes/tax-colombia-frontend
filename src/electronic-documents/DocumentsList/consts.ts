import type { DocumentListScope } from '../types'

export const SEARCH_PREFIX: Readonly<Record<DocumentListScope, string>> = {
  invoice: 'invoice_',
  support: 'support_',
  all: '',
}

export const TYPE_DOCUMENT_IDS: Readonly<Record<DocumentListScope, readonly number[] | null>> = {
  invoice: [1, 2, 3, 4, 5],
  support: [11, 13],
  all: null,
}

export const HABILITATION_AMBIENT = 2

export const SALES_INVOICE_TYPE = 1

export const ALL_SCOPE_BADGES = [
  { scope: 'invoice', label: 'Facturas' },
  { scope: 'support', label: 'Soporte' },
] as const
