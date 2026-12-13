import type { EventQuery } from '../types'

export function readEventQuery(search: URLSearchParams): EventQuery {
  return {
    field: search.get('event_search_field') ?? 'number',
    term: search.get('event_search') ?? '',
    to: search.get('event_search_to') ?? '',
    page: Number(search.get('event_page') ?? '1'),
  }
}

export function writeEventQuery(search: URLSearchParams, query: EventQuery): URLSearchParams {
  const params = new URLSearchParams(search)
  const entries: [string, string][] = [
    ['event_search_field', query.field],
    ['event_search', query.term],
    ['event_search_to', query.to],
    ['event_page', query.page > 1 ? String(query.page) : ''],
  ]
  for (const [name, value] of entries) {
    if (value) params.set(name, value)
    else params.delete(name)
  }
  return params
}

export function describeSearch(query: EventQuery): { searching: boolean; display: string } {
  return {
    searching: query.term !== '' || (query.field === 'date' && query.to !== ''),
    display: query.term && query.to ? `${query.term} a ${query.to}` : query.term || query.to,
  }
}
