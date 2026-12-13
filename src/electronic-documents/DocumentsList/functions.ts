import type { CatalogEntry } from '../../catalogs'
import type { FilterField } from '../../design-system'
import { translate as t } from '../texts'
import type { DocumentListScope, DocumentQuery } from '../types'
import { SEARCH_PREFIX, TYPE_DOCUMENT_IDS } from './consts'

export function documentFilterFields(
  scope: DocumentListScope,
  typeDocuments: readonly CatalogEntry[]
): FilterField[] {
  const allowed = TYPE_DOCUMENT_IDS[scope]
  const types = typeDocuments.filter(entry => allowed === null || allowed.includes(entry.id))
  return [
    { key: 'number', label: t('documents.number'), control: 'text' },
    { key: 'prefix', label: t('documents.prefix'), control: 'text' },
    { key: 'client', label: t('documents.client'), control: 'text' },
    { key: 'date', label: t('documents.date'), control: 'date' },
    ...(types.length > 0
      ? [
          {
            key: 'type',
            label: t('documents.typeDocument'),
            control: 'select' as const,
            options: types.map(entry => ({ value: String(entry.id), label: entry.name })),
          },
        ]
      : []),
    {
      key: 'state',
      label: t('documents.valid'),
      control: 'select',
      options: [
        { value: 'si', label: t('documents.yesAccent') },
        { value: 'no', label: t('documents.no') },
      ],
    },
    {
      key: 'ambient',
      label: t('documents.ambient'),
      control: 'select',
      options: [
        { value: 'hab', label: t('common.habilitation') },
        { value: 'prod', label: t('common.production') },
      ],
    },
  ]
}

export function readQuery(scope: DocumentListScope, search: URLSearchParams): DocumentQuery {
  const prefix = SEARCH_PREFIX[scope]
  return {
    field: search.get(`${prefix}search_field`) ?? 'number',
    term: search.get(`${prefix}search`) ?? '',
    to: search.get(`${prefix}search_to`) ?? '',
    page: Number(search.get(`${prefix}page`) ?? '1'),
  }
}

export function writeQuery(
  scope: DocumentListScope,
  search: URLSearchParams,
  query: DocumentQuery
): URLSearchParams {
  const prefix = SEARCH_PREFIX[scope]
  const next = new URLSearchParams(search)
  const entries: [string, string][] = [
    [`${prefix}search_field`, query.field],
    [`${prefix}search`, query.term],
    [`${prefix}search_to`, query.to],
    [`${prefix}page`, query.page > 1 ? String(query.page) : ''],
  ]
  for (const [name, value] of entries) {
    if (value) next.set(name, value)
    else next.delete(name)
  }
  return next
}

export function describeDocumentSearch(
  fields: readonly FilterField[],
  query: DocumentQuery
): { field: FilterField | undefined; searching: boolean; display: string } {
  const field = fields.find(candidate => candidate.key === query.field)
  const label = field?.options?.find(option => option.value === query.term)?.label
  const range = query.term && query.to ? `${query.term} a ${query.to}` : query.term || query.to
  return {
    field,
    searching: query.term !== '' || (query.field === 'date' && query.to !== ''),
    display: label ?? range,
  }
}
