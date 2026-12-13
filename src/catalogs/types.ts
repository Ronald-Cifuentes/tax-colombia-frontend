export type CatalogName =
  | 'type_document_identifications'
  | 'type_regimes'
  | 'type_liabilities'
  | 'type_organizations'
  | 'type_documents'
  | 'departments'
  | 'municipalities'

export interface CatalogEntry {
  id: number
  name: string
  code?: string
  departmentId?: number
}

export type Catalogs<N extends CatalogName> = Readonly<Record<N, readonly CatalogEntry[]>>
