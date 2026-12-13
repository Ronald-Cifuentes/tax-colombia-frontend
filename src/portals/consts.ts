import type { SelectOption } from '../design-system'

export const PORTAL_BRAND = 'APIDIAN'

const DOCUMENT_NUMBER_FIELDS: readonly SelectOption[] = [
  { value: '1', label: 'Factura electrónica de Venta: Numero' },
  { value: '2', label: 'Factura electrónica de venta - exportación: Numero' },
  { value: '3', label: 'Instrumento electrónico de transmisión - tipo 03: Numero' },
  { value: '4', label: 'Nota Credito: Numero' },
  { value: '5', label: 'Nota Debito: Numero' },
  { value: '11', label: 'Documento Soporte Electrónico: Numero' },
]

export const OWNER_SEARCH_FIELDS: readonly SelectOption[] = [
  ...DOCUMENT_NUMBER_FIELDS,
  { value: '6', label: 'Fecha' },
  { value: '7', label: 'Nit Empresa' },
  { value: '8', label: 'ID Cliente' },
  { value: '9', label: 'Prefijo' },
]

export const SELLER_SEARCH_FIELDS: readonly SelectOption[] = [
  ...DOCUMENT_NUMBER_FIELDS,
  { value: '6', label: 'Fecha' },
  { value: '7', label: 'ID Cliente' },
  { value: '8', label: 'Prefijo' },
]

export const EVENT_SEARCH_FIELDS: readonly SelectOption[] = [
  { value: '1', label: 'Numero' },
  { value: '2', label: 'Nit Emisor' },
  { value: '3', label: 'Nombre Emisor' },
  { value: '4', label: 'Acusadas' },
  { value: '5', label: 'Recibidas' },
  { value: '6', label: 'Aceptadas' },
  { value: '7', label: 'Rechazadas' },
  { value: '8', label: 'Prefijo' },
]

export const TACIT_ACCEPTANCE_EVENT = '5'

export const SALES_INVOICE_TYPE_DOCUMENT_ID = 1

export const UNAUTHENTICATED = 401
